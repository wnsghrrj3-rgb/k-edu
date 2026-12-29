-- ============================================================
-- 금성프로젝트(학교 업무) — ① 파일 전달 ② 작업 내용 서버 저장 ③ 자동 전달 규칙
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61) · 할 일판 파일 창고(setup_school_tasks_v15_storage.sql, 버킷 school)
-- 표는 모두 RLS 켜고 정책 없음 → 아래 함수로만 드나든다. 여러 번 실행해도 된다.
-- ============================================================

-- ── 표 ──
CREATE TABLE IF NOT EXISTS sch_sends (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  title      text NOT NULL,
  note       text NOT NULL DEFAULT '',
  sender     uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  target     jsonb NOT NULL DEFAULT '{}'::jsonb,   -- 고른 묶음(기록용)
  rule_id    uuid,                                 -- 자동 전달이면 그 규칙
  source     text,                                 -- 자동 전달이면 어디서 왔나 (예: sign:<문서 id>)
  closed_at  timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sch_sends_school ON sch_sends (school_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS sch_sends_once ON sch_sends (rule_id, source) WHERE rule_id IS NOT NULL;   -- 같은 규칙이 같은 문서에 두 번 보내지 않게

CREATE TABLE IF NOT EXISTS sch_send_files (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  send_id uuid NOT NULL REFERENCES sch_sends(id) ON DELETE CASCADE,
  kind    text NOT NULL CHECK (kind IN ('file','link')),
  name    text NOT NULL,
  path    text,          -- file: 창고 school 안의 경로
  url     text,          -- link: 주소
  size    bigint,
  CHECK ((kind = 'file' AND path IS NOT NULL) OR (kind = 'link' AND url IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS sch_send_files_send ON sch_send_files (send_id);

CREATE TABLE IF NOT EXISTS sch_send_to (
  send_id    uuid NOT NULL REFERENCES sch_sends(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  read_at    timestamptz,
  PRIMARY KEY (send_id, teacher_id)
);
CREATE INDEX IF NOT EXISTS sch_send_to_teacher ON sch_send_to (teacher_id, read_at);

CREATE TABLE IF NOT EXISTS sch_send_rules (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  name       text NOT NULL,
  doc_kind   text NOT NULL DEFAULT 'any',          -- 어떤 문서의 결재가 끝났을 때: weekly, mathdr, any
  target     jsonb NOT NULL DEFAULT '{}'::jsonb,   -- 받는 묶음. doc_grade=true 면 「그 문서 학년을 맡은 선생님」
  active     boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES teachers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sch_store (
  school_id  text NOT NULL,
  kind       text NOT NULL CHECK (kind IN ('ilji','weekly','mathdr','year','jubeon')),
  key        text NOT NULL,
  body       jsonb NOT NULL,
  updated_by uuid REFERENCES teachers(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (school_id, kind, key)
);

ALTER TABLE sch_sends      ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_send_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_send_to    ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_send_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_store      ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_sends, sch_send_files, sch_send_to, sch_send_rules, sch_store FROM anon, authenticated;

-- ── 받는 묶음 풀기 ──
-- target = {all, depts:[부서 열쇠], dept_heads, grades:[학년], grade_heads, positions:['vice','principal'], ids:[교사 id], doc_grade}
-- p_grade 는 doc_grade 가 켜져 있을 때 쓰는 「그 문서의 학년」.
CREATE OR REPLACE FUNCTION sch_send_resolve(p_school text, p_target jsonb, p_grade int DEFAULT NULL) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT t.id
    FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id
   WHERE t.school_id = p_school AND t.approval IN ('auto','approved')
     AND ( COALESCE((p_target->>'all')::boolean, false)
        OR (p.dept IS NOT NULL AND COALESCE(p_target->'depts','[]'::jsonb) ? p.dept)
        OR (COALESCE((p_target->>'dept_heads')::boolean, false) AND p.dept_role = 'head')
        OR (p.grade IS NOT NULL AND COALESCE(p_target->'grades','[]'::jsonb) @> to_jsonb(p.grade))
        OR (COALESCE((p_target->>'grade_heads')::boolean, false) AND p.grade_head)
        OR (p.position IN ('vice','principal') AND COALESCE(p_target->'positions','[]'::jsonb) ? p.position)
        OR (COALESCE(p_target->'ids','[]'::jsonb) ? t.id::text)
        OR (COALESCE((p_target->>'doc_grade')::boolean, false) AND p_grade IS NOT NULL AND p.grade = p_grade) )
$fn$;

-- ── ① 파일 전달 ──
-- 보내기. p_files = [{kind:'file', name, path, size} | {kind:'link', name, url}]. 파일 경로는 「우리 학교 id/<이 전달의 id>/send/…」 여야 한다.
CREATE OR REPLACE FUNCTION sch_send_create(p_id uuid, p_title text, p_note text, p_target jsonb, p_files jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int; v_bad int;
BEGIN
  IF btrim(COALESCE(p_title,'')) = '' THEN RETURN jsonb_build_object('ok', false, 'reason', 'title'); END IF;
  IF jsonb_typeof(COALESCE(p_files,'[]'::jsonb)) <> 'array' OR jsonb_array_length(COALESCE(p_files,'[]'::jsonb)) > 20 THEN RETURN jsonb_build_object('ok', false, 'reason', 'files'); END IF;
  SELECT count(*) INTO v_bad FROM jsonb_array_elements(COALESCE(p_files,'[]'::jsonb)) f
   WHERE NOT ( (f->>'kind' = 'file' AND (f->>'path') LIKE v_sid || '/' || p_id::text || '/send/%' AND position('..' in f->>'path') = 0)
            OR (f->>'kind' = 'link' AND (f->>'url') ~* '^https?://') )
      OR btrim(COALESCE(f->>'name','')) = '';
  IF v_bad > 0 THEN RETURN jsonb_build_object('ok', false, 'reason', 'files'); END IF;
  IF (SELECT count(*) FROM sch_send_resolve(v_sid, p_target) x WHERE x <> v_me) = 0 THEN RETURN jsonb_build_object('ok', false, 'reason', 'nobody'); END IF;
  INSERT INTO sch_sends (id, school_id, title, note, sender, target) VALUES (p_id, v_sid, left(btrim(p_title),120), left(COALESCE(p_note,''),2000), v_me, COALESCE(p_target,'{}'::jsonb));
  INSERT INTO sch_send_files (send_id, kind, name, path, url, size)
  SELECT p_id, f->>'kind', left(f->>'name',200), CASE WHEN f->>'kind'='file' THEN f->>'path' END, CASE WHEN f->>'kind'='link' THEN left(f->>'url',1000) END, NULLIF(f->>'size','')::bigint
    FROM jsonb_array_elements(COALESCE(p_files,'[]'::jsonb)) f;
  INSERT INTO sch_send_to (send_id, teacher_id) SELECT p_id, x FROM sch_send_resolve(v_sid, p_target) x WHERE x <> v_me;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'id', p_id, 'to', v_n);
END $fn$;

-- 받는 사람 미리 보기 (보내기 전에 누구에게 가는지)
CREATE OR REPLACE FUNCTION sch_send_preview(p_target jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN COALESCE((SELECT jsonb_agg(COALESCE(t.name,'') ORDER BY t.name) FROM sch_send_resolve(v_sid, p_target) x JOIN teachers t ON t.id = x WHERE x <> v_me), '[]'::jsonb);
END $fn$;

CREATE OR REPLACE FUNCTION sch_send_files_json(p_send uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('kind', f.kind, 'name', f.name, 'path', f.path, 'url', f.url, 'size', f.size) ORDER BY f.name), '[]'::jsonb)
    FROM sch_send_files f WHERE f.send_id = p_send
$fn$;

-- 받은 것 · 보낸 것
CREATE OR REPLACE FUNCTION sch_send_inbox() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN jsonb_build_object(
    'inbox', COALESCE((SELECT jsonb_agg(x.j) FROM (
        SELECT jsonb_build_object('id', s.id, 'title', s.title, 'note', s.note, 'auto', s.rule_id IS NOT NULL, 'created_at', s.created_at, 'read_at', r.read_at,
                 'sender_name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = s.sender), 'files', sch_send_files_json(s.id)) j
          FROM sch_send_to r JOIN sch_sends s ON s.id = r.send_id
         WHERE r.teacher_id = v_me AND s.school_id = v_sid AND s.closed_at IS NULL
         ORDER BY (r.read_at IS NOT NULL), s.created_at DESC LIMIT 100) x), '[]'::jsonb),
    'sent', COALESCE((SELECT jsonb_agg(x.j) FROM (
        SELECT jsonb_build_object('id', s.id, 'title', s.title, 'note', s.note, 'auto', s.rule_id IS NOT NULL, 'created_at', s.created_at, 'files', sch_send_files_json(s.id),
                 'total', (SELECT count(*) FROM sch_send_to r WHERE r.send_id = s.id),
                 'read',  (SELECT count(*) FROM sch_send_to r WHERE r.send_id = s.id AND r.read_at IS NOT NULL)) j
          FROM sch_sends s WHERE s.sender = v_me AND s.school_id = v_sid AND s.closed_at IS NULL
         ORDER BY s.created_at DESC LIMIT 100) x), '[]'::jsonb));
END $fn$;

-- 열어 봤음 (받은 사람만)
CREATE OR REPLACE FUNCTION sch_send_read(p_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  UPDATE sch_send_to SET read_at = COALESCE(read_at, now()) WHERE send_id = p_id AND teacher_id = v_me;
  RETURN FOUND;
END $fn$;

-- 누가 열어 봤나 (보낸 사람 또는 학교 관리자)
CREATE OR REPLACE FUNCTION sch_send_status(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  IF NOT EXISTS (SELECT 1 FROM sch_sends s WHERE s.id = p_id AND s.school_id = kedu_my_school_id() AND (s.sender = v_me OR kedu_is_school_admin() OR kedu_is_admin())) THEN RETURN NULL; END IF;
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('name', COALESCE(t.name,''), 'read_at', r.read_at) ORDER BY (r.read_at IS NULL), t.name)
                     FROM sch_send_to r JOIN teachers t ON t.id = r.teacher_id WHERE r.send_id = p_id), '[]'::jsonb);
END $fn$;

-- 내리기 (보낸 사람). 지우지 않고 가린다. 돌려주는 값 = 창고에서 지울 파일 경로들.
CREATE OR REPLACE FUNCTION sch_send_close(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  UPDATE sch_sends SET closed_at = now() WHERE id = p_id AND sender = v_me AND school_id = kedu_my_school_id() AND closed_at IS NULL;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false); END IF;
  RETURN jsonb_build_object('ok', true, 'paths', COALESCE((SELECT jsonb_agg(f.path) FROM sch_send_files f WHERE f.send_id = p_id AND f.kind = 'file'), '[]'::jsonb));
END $fn$;

-- ── ③ 자동 전달 규칙 ──
CREATE OR REPLACE FUNCTION sch_send_rules_get() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN jsonb_build_object('can_set', kedu_is_school_admin() OR kedu_is_admin(),
    'rules', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'doc_kind', r.doc_kind, 'target', r.target, 'active', r.active,
                         'to', (SELECT COALESCE(jsonb_agg(COALESCE(t.name,'') ORDER BY t.name), '[]'::jsonb) FROM sch_send_resolve(v_sid, r.target - 'doc_grade') x JOIN teachers t ON t.id = x)) ORDER BY r.created_at)
                         FROM sch_send_rules r WHERE r.school_id = v_sid), '[]'::jsonb));
END $fn$;

-- 규칙 한 줄 저장(새로 만들거나 고치기) · 지우기 — 학교 관리자만
CREATE OR REPLACE FUNCTION sch_send_rule_save(p jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_id uuid;
BEGIN
  IF NOT (kedu_is_school_admin() OR kedu_is_admin()) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF COALESCE(p->>'id','') <> '' THEN
    UPDATE sch_send_rules SET name = left(btrim(p->>'name'),80), doc_kind = CASE WHEN p->>'doc_kind' IN ('weekly','mathdr') THEN p->>'doc_kind' ELSE 'any' END,
           target = COALESCE(p->'target','{}'::jsonb), active = COALESCE((p->>'active')::boolean, true)
     WHERE id = (p->>'id')::uuid AND school_id = v_sid RETURNING id INTO v_id;
  ELSE
    INSERT INTO sch_send_rules (school_id, name, doc_kind, target, active, created_by)
    VALUES (v_sid, left(btrim(COALESCE(p->>'name','자동 전달')),80), CASE WHEN p->>'doc_kind' IN ('weekly','mathdr') THEN p->>'doc_kind' ELSE 'any' END,
            COALESCE(p->'target','{}'::jsonb), COALESCE((p->>'active')::boolean, true), v_me) RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END $fn$;

CREATE OR REPLACE FUNCTION sch_send_rule_delete(p_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  IF NOT (kedu_is_school_admin() OR kedu_is_admin()) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM sch_send_rules WHERE id = p_id AND school_id = kedu_my_school_id();
  RETURN FOUND;
END $fn$;

-- 결재가 끝나는 순간, 켜져 있는 규칙대로 그 문서를 전달한다 (보낸 사람 = 문서를 올린 교사, 파일 = 그 문서로 가는 주소)
CREATE OR REPLACE FUNCTION sch_send_on_sign_done() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE r sch_send_rules; v_id uuid; v_page text;
BEGIN
  IF NEW.kind = 'submit' THEN RETURN NEW; END IF;   -- 정기 제출(출석부 등)은 자동 전달에서 뺀다 (setup_school_submit.sql)
  IF NEW.status <> 'done' OR (TG_OP = 'UPDATE' AND OLD.status = 'done') THEN RETURN NEW; END IF;
  v_page := CASE NEW.kind WHEN 'weekly' THEN '/school/weekly/' WHEN 'mathdr' THEN '/school/mathdr/' ELSE '/school/sign/' END || '?doc=' || NEW.id::text;
  FOR r IN SELECT * FROM sch_send_rules WHERE school_id = NEW.school_id AND active AND (doc_kind = 'any' OR doc_kind = NEW.kind) LOOP
    IF EXISTS (SELECT 1 FROM sch_send_resolve(NEW.school_id, r.target, NEW.grade) x WHERE x <> NEW.created_by) THEN
      v_id := gen_random_uuid();
      INSERT INTO sch_sends (id, school_id, title, note, sender, target, rule_id, source)
      VALUES (v_id, NEW.school_id, left(NEW.title,120), '결재가 끝나서 자동으로 전달된 문서입니다. (' || r.name || ')', NEW.created_by, r.target, r.id, 'sign:' || NEW.id::text)
      ON CONFLICT DO NOTHING;
      IF FOUND THEN
        INSERT INTO sch_send_files (send_id, kind, name, url) VALUES (v_id, 'link', left(NEW.title,200), v_page);
        INSERT INTO sch_send_to (send_id, teacher_id) SELECT v_id, x FROM sch_send_resolve(NEW.school_id, r.target, NEW.grade) x WHERE x <> NEW.created_by;
      END IF;
    END IF;
  END LOOP;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS sch_sign_done_send ON sch_sign_docs;
CREATE TRIGGER sch_sign_done_send AFTER INSERT OR UPDATE OF status ON sch_sign_docs FOR EACH ROW EXECUTE FUNCTION sch_send_on_sign_done();

-- ── ② 작업 내용 서버 저장 (학교 일지 · 주간 학습 계획에서 고친 칸 · 수학박사 · 한 해 행사에 단 할 일) ──
-- 같은 학교 승인 교사가 함께 읽고 쓴다. 나중에 쓴 것이 남는다.
CREATE OR REPLACE FUNCTION sch_store_get(p_kind text, p_key text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN (SELECT jsonb_build_object('body', s.body, 'updated_at', s.updated_at, 'by', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = s.updated_by))
            FROM sch_store s WHERE s.school_id = kedu_my_school_id() AND s.kind = p_kind AND s.key = p_key);
END $fn$;

-- 열쇠가 p_prefix 로 시작하는 것을 한꺼번에 (예: 한 학년 네 반)
CREATE OR REPLACE FUNCTION sch_store_many(p_kind text, p_prefix text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN COALESCE((SELECT jsonb_object_agg(s.key, s.body) FROM sch_store s
                    WHERE s.school_id = kedu_my_school_id() AND s.kind = p_kind AND left(s.key, length(p_prefix)) = p_prefix), '{}'::jsonb);
END $fn$;

CREATE OR REPLACE FUNCTION sch_store_set(p_kind text, p_key text, p_body jsonb) RETURNS timestamptz
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_at timestamptz;
BEGIN
  IF p_kind NOT IN ('ilji','weekly','mathdr','year','jubeon') OR length(COALESCE(p_key,'')) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'bad key'; END IF;
  IF p_kind = 'jubeon' AND NOT (CASE WHEN p_key LIKE '%:plan' THEN sch_jubeon_can() ELSE sch_jubeon_writer(p_key) END) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_kind = 'weekly' AND NOT sch_weekly_writer(p_key) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_body IS NULL OR p_body = 'null'::jsonb THEN
    DELETE FROM sch_store WHERE school_id = v_sid AND kind = p_kind AND key = p_key; RETURN now();
  END IF;
  IF length(p_body::text) > 600000 THEN RAISE EXCEPTION 'too big'; END IF;
  INSERT INTO sch_store (school_id, kind, key, body, updated_by) VALUES (v_sid, p_kind, p_key, p_body, v_me)
  ON CONFLICT (school_id, kind, key) DO UPDATE SET body = EXCLUDED.body, updated_by = v_me, updated_at = now()
  RETURNING updated_at INTO v_at;
  RETURN v_at;
END $fn$;

-- ── 권한 ──
REVOKE ALL ON FUNCTION sch_send_resolve(text,jsonb,int), sch_send_create(uuid,text,text,jsonb,jsonb), sch_send_preview(jsonb), sch_send_files_json(uuid), sch_send_inbox(),
  sch_send_read(uuid), sch_send_status(uuid), sch_send_close(uuid), sch_send_rules_get(), sch_send_rule_save(jsonb), sch_send_rule_delete(uuid), sch_send_on_sign_done(),
  sch_store_get(text,text), sch_store_many(text,text), sch_store_set(text,text,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_send_create(uuid,text,text,jsonb,jsonb), sch_send_preview(jsonb), sch_send_inbox(), sch_send_read(uuid), sch_send_status(uuid), sch_send_close(uuid),
  sch_send_rules_get(), sch_send_rule_save(jsonb), sch_send_rule_delete(uuid), sch_store_get(text,text), sch_store_many(text,text), sch_store_set(text,text,jsonb) TO authenticated;

-- ── 파일 창고(school) 올리기 규칙: 「우리 학교 id/<전달 id>/send/파일」 자리에 승인 교사가 올릴 수 있다 ──
-- 읽기는 이미 있는 규칙(같은 학교 교사)이 맡는다. 창고가 없는 곳(시험용 DB)에서는 건너뛴다.
DO $do$
BEGIN
  IF to_regclass('storage.objects') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "school_send_insert" ON storage.objects';
    EXECUTE $p$CREATE POLICY "school_send_insert" ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'school' AND kedu_teacher_approved()
                  AND (storage.foldername(name))[1] = kedu_my_school_id()
                  AND (storage.foldername(name))[2] ~ '^[0-9a-f-]{36}$'
                  AND (storage.foldername(name))[3] = 'send')$p$;
  END IF;
END $do$;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_send_%' OR proname LIKE 'sch_store_%';  → 15
