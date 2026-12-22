-- ============================================================
-- 금성프로젝트(학교 업무) — 업무 자료: 지난해 원본 올리기 · 전체 묶음 내려받기 · 올해본 한꺼번에 들이기
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61)
-- 표는 모두 RLS 켜고 정책 없음 → 아래 함수로만 드나든다. 파일은 새 비공개 창고 schoolwork 에 둔다
-- (창고 school 은 같은 학교 교사면 누구나 읽을 수 있어서, 부서 밖 사람이 못 열게 따로 둔다). 여러 번 실행해도 된다.
--
-- 누가 무엇을 보나
--   · 원본·올해본: 올린 사람, 맡은 사람, 그 부서 사람, 묶음 담당
--   · 전체 묶음 내려받기 · 한꺼번에 들이기: 묶음 담당 한 사람만 (학교 관리자가 여럿이어도 다른 사람은 못 쓴다)
--   · 묶음 담당: 아직 없을 때 학교 관리자가 한 번 맡는다. 그 뒤로는 묶음 담당 본인만 다른 사람에게 넘길 수 있다.
-- ============================================================

CREATE TABLE IF NOT EXISTS sch_work_keeper (
  school_id  text PRIMARY KEY,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  set_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sch_works (
  id         uuid PRIMARY KEY,
  school_id  text NOT NULL,
  kind       text NOT NULL CHECK (kind IN ('orig','new')),        -- orig 지난해 원본 · new 올해본
  orig_id    uuid REFERENCES sch_works(id) ON DELETE SET NULL,    -- 올해본이 어느 원본에서 나왔나
  dept       text NOT NULL,                                       -- 부서 열쇠 (school/depts.js)
  title      text NOT NULL,
  note       text NOT NULL DEFAULT '',
  year       int  NOT NULL,                                       -- 학년도
  event      text NOT NULL DEFAULT '',                            -- 달린 학사력 행사 이름 (올해본)
  checks     jsonb NOT NULL DEFAULT '[]'::jsonb,                  -- 사람이 확인할 곳 (올해본)
  status     text NOT NULL CHECK (status IN ('orig','check','done')),
  owner      uuid REFERENCES teachers(id) ON DELETE SET NULL,     -- 맡은 사람 (올해본을 확인할 사람)
  created_by uuid REFERENCES teachers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  done_by    uuid REFERENCES teachers(id) ON DELETE SET NULL,
  done_at    timestamptz
);
ALTER TABLE sch_works ADD COLUMN IF NOT EXISTS final boolean NOT NULL DEFAULT false;   -- 맡은 사람이 실제로 쓴 최종본으로 파일을 바꿨나 (올해본)
CREATE INDEX IF NOT EXISTS sch_works_school ON sch_works (school_id, kind, dept, created_at DESC);
CREATE INDEX IF NOT EXISTS sch_works_owner  ON sch_works (owner, status);

CREATE TABLE IF NOT EXISTS sch_work_files (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id uuid NOT NULL REFERENCES sch_works(id) ON DELETE CASCADE,
  name    text NOT NULL,
  path    text NOT NULL UNIQUE,     -- 창고 schoolwork 안의 경로: <학교 id>/<자료 id>/<uuid>.<확장자>
  size    bigint
);
CREATE INDEX IF NOT EXISTS sch_work_files_work ON sch_work_files (work_id);

ALTER TABLE sch_work_keeper ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_works       ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_work_files  ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_work_keeper, sch_works, sch_work_files FROM anon, authenticated;

-- ── 묶음 담당 ──
CREATE OR REPLACE FUNCTION sch_work_is_keeper() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved()
     AND EXISTS (SELECT 1 FROM sch_work_keeper k WHERE k.school_id = kedu_my_school_id() AND k.teacher_id = cw_my_teacher_id())
$fn$;

CREATE OR REPLACE FUNCTION sch_work_me() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_k uuid;
BEGIN
  SELECT teacher_id INTO v_k FROM sch_work_keeper WHERE school_id = v_sid;
  RETURN jsonb_build_object('me', v_me, 'school_id', v_sid,
    'dept', (SELECT p.dept FROM sch_people p WHERE p.teacher_id = v_me),
    'dept_head', COALESCE((SELECT p.dept_role = 'head' FROM sch_people p WHERE p.teacher_id = v_me), false),
    'keeper', v_k IS NOT NULL AND v_k = v_me,
    'keeper_set', v_k IS NOT NULL,
    'can_claim', v_k IS NULL AND (kedu_is_school_admin() OR kedu_is_admin()));
END $fn$;

-- 아직 묶음 담당이 없을 때, 학교 관리자가 맡는다.
CREATE OR REPLACE FUNCTION sch_work_keeper_claim() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int;
BEGIN
  IF NOT (kedu_is_school_admin() OR kedu_is_admin()) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_admin'); END IF;
  INSERT INTO sch_work_keeper (school_id, teacher_id) VALUES (v_sid, v_me) ON CONFLICT (school_id) DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n = 0 AND NOT sch_work_is_keeper() THEN RETURN jsonb_build_object('ok', false, 'reason', 'taken'); END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- 묶음 담당 본인만 다른 선생님에게 넘길 수 있다.
CREATE OR REPLACE FUNCTION sch_work_keeper_give(p_teacher uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT sch_work_is_keeper() THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_keeper'); END IF;
  IF NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = p_teacher AND t.school_id = v_sid AND t.approval IN ('auto','approved')) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'nobody'); END IF;
  UPDATE sch_work_keeper SET teacher_id = p_teacher, set_at = now() WHERE school_id = v_sid AND teacher_id = v_me;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- ── 볼 수 있나 ──
CREATE OR REPLACE FUNCTION sch_work_sees(p_work uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND EXISTS (
    SELECT 1 FROM sch_works w
     WHERE w.id = p_work AND w.school_id = kedu_my_school_id()
       AND ( w.created_by = cw_my_teacher_id() OR w.owner = cw_my_teacher_id()
          OR w.dept = (SELECT p.dept FROM sch_people p WHERE p.teacher_id = cw_my_teacher_id())
          OR sch_work_is_keeper() ))
$fn$;

-- 창고 정책이 쓰는 것: 이 경로의 파일을 내가 읽어도 되나
CREATE OR REPLACE FUNCTION sch_work_can_read(p_path text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT EXISTS (SELECT 1 FROM sch_work_files f WHERE f.path = p_path AND sch_work_sees(f.work_id))
$fn$;

CREATE OR REPLACE FUNCTION sch_work_files_json(p_work uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('name', f.name, 'path', f.path, 'size', f.size) ORDER BY f.name), '[]'::jsonb)
    FROM sch_work_files f WHERE f.work_id = p_work
$fn$;

-- p_files = [{name, path, size}] 가 「<학교 id>/<자료 id>/…」 아래에 있는지
CREATE OR REPLACE FUNCTION sch_work_files_ok(p_sid text, p_id uuid, p_files jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT jsonb_typeof(COALESCE(p_files,'[]'::jsonb)) = 'array' AND jsonb_array_length(COALESCE(p_files,'[]'::jsonb)) <= 20
     AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(COALESCE(p_files,'[]'::jsonb)) f
                      WHERE btrim(COALESCE(f->>'name','')) = '' OR COALESCE(f->>'path','') NOT LIKE p_sid || '/' || p_id::text || '/%'
                         OR position('..' in f->>'path') > 0)
$fn$;

-- ── 지난해 원본 올리기 (선생님 누구나) ──
CREATE OR REPLACE FUNCTION sch_work_add(p_id uuid, p_title text, p_dept text, p_year int, p_note text, p_files jsonb, p_agree boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT COALESCE(p_agree, false) THEN RETURN jsonb_build_object('ok', false, 'reason', 'agree'); END IF;
  IF btrim(COALESCE(p_title,'')) = '' THEN RETURN jsonb_build_object('ok', false, 'reason', 'title'); END IF;
  IF COALESCE(p_dept,'') !~ '^[a-z]{2,20}$' THEN RETURN jsonb_build_object('ok', false, 'reason', 'dept'); END IF;
  IF p_year IS NULL OR p_year < 2000 OR p_year > 2100 THEN RETURN jsonb_build_object('ok', false, 'reason', 'year'); END IF;
  IF NOT sch_work_files_ok(v_sid, p_id, p_files) THEN RETURN jsonb_build_object('ok', false, 'reason', 'files'); END IF;
  IF jsonb_array_length(COALESCE(p_files,'[]'::jsonb)) = 0 AND btrim(COALESCE(p_note,'')) = '' THEN RETURN jsonb_build_object('ok', false, 'reason', 'empty'); END IF;
  INSERT INTO sch_works (id, school_id, kind, dept, title, note, year, status, owner, created_by)
  VALUES (p_id, v_sid, 'orig', p_dept, left(btrim(p_title),120), left(COALESCE(p_note,''),4000), p_year, 'orig', v_me, v_me);
  INSERT INTO sch_work_files (work_id, name, path, size)
  SELECT p_id, left(f->>'name',200), f->>'path', NULLIF(f->>'size','')::bigint FROM jsonb_array_elements(COALESCE(p_files,'[]'::jsonb)) f;
  RETURN jsonb_build_object('ok', true, 'id', p_id);
END $fn$;

-- ── 목록: 내가 볼 수 있는 것만 ──
CREATE OR REPLACE FUNCTION sch_work_json(w sch_works) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT jsonb_build_object('id', w.id, 'kind', w.kind, 'orig_id', w.orig_id, 'dept', w.dept, 'title', w.title, 'note', w.note, 'year', w.year,
    'event', w.event, 'checks', w.checks, 'status', w.status, 'final', w.final, 'created_at', w.created_at, 'done_at', w.done_at,
    'owner', w.owner, 'owner_name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = w.owner),
    'by', w.created_by, 'by_name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = w.created_by),
    'done_name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = w.done_by),
    'files', sch_work_files_json(w.id))
$fn$;

CREATE OR REPLACE FUNCTION sch_work_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN COALESCE((SELECT jsonb_agg(sch_work_json(w) ORDER BY w.created_at DESC)
                     FROM sch_works w WHERE w.school_id = v_sid AND sch_work_sees(w.id)), '[]'::jsonb);
END $fn$;

-- 처음 화면용: 내가 확인할 올해본
CREATE OR REPLACE FUNCTION sch_work_todo() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('id', w.id, 'title', w.title, 'dept', w.dept, 'year', w.year, 'checks', jsonb_array_length(w.checks)) ORDER BY w.created_at DESC)
                     FROM sch_works w WHERE w.school_id = v_sid AND w.kind = 'new' AND w.status = 'check' AND w.owner = v_me), '[]'::jsonb);
END $fn$;

-- ── 지우기: 올린 사람(원본) 또는 묶음 담당. 창고에서 지울 경로를 돌려준다. ──
CREATE OR REPLACE FUNCTION sch_work_delete(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); w sch_works; v_paths jsonb;
BEGIN
  SELECT * INTO w FROM sch_works WHERE id = p_id AND school_id = v_sid;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'none'); END IF;
  IF NOT (sch_work_is_keeper() OR (w.kind = 'orig' AND w.created_by = v_me)) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_yours'); END IF;
  SELECT COALESCE(jsonb_agg(f.path), '[]'::jsonb) INTO v_paths FROM sch_work_files f WHERE f.work_id = p_id;
  DELETE FROM sch_works WHERE id = p_id;
  RETURN jsonb_build_object('ok', true, 'paths', v_paths);
END $fn$;

-- ── 올해본 확인 끝 / 되돌리기: 맡은 사람, 그 부서 부장, 묶음 담당 ──
CREATE OR REPLACE FUNCTION sch_work_done(p_id uuid, p_on boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); w sch_works;
BEGIN
  SELECT * INTO w FROM sch_works WHERE id = p_id AND school_id = v_sid AND kind = 'new';
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'none'); END IF;
  IF NOT ( w.owner = v_me OR sch_work_is_keeper()
        OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.dept = w.dept AND p.dept_role = 'head') ) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_yours'); END IF;
  IF COALESCE(p_on, true) THEN UPDATE sch_works SET status = 'done', done_by = v_me, done_at = now() WHERE id = p_id;
  ELSE UPDATE sch_works SET status = 'check', done_by = NULL, done_at = NULL WHERE id = p_id; END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- ── 올해본 파일을 실제로 쓴 최종본으로 바꾸기: 맡은 사람, 그 부서 부장, 묶음 담당 ──
-- 다음 해에는 이 최종본이 원본 노릇을 한다. 창고에서 지울 옛 경로를 돌려준다.
CREATE OR REPLACE FUNCTION sch_work_final(p_id uuid, p_files jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); w sch_works; v_paths jsonb;
BEGIN
  SELECT * INTO w FROM sch_works WHERE id = p_id AND school_id = v_sid AND kind = 'new';
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'none'); END IF;
  IF NOT ( w.owner = v_me OR sch_work_is_keeper()
        OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.dept = w.dept AND p.dept_role = 'head') ) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_yours'); END IF;
  IF NOT sch_work_files_ok(v_sid, p_id, p_files) OR jsonb_array_length(COALESCE(p_files,'[]'::jsonb)) = 0 THEN RETURN jsonb_build_object('ok', false, 'reason', 'files'); END IF;
  SELECT COALESCE(jsonb_agg(f.path), '[]'::jsonb) INTO v_paths FROM sch_work_files f
   WHERE f.work_id = p_id AND f.path NOT IN (SELECT x->>'path' FROM jsonb_array_elements(p_files) x);
  DELETE FROM sch_work_files WHERE work_id = p_id;
  INSERT INTO sch_work_files (work_id, name, path, size)
  SELECT p_id, left(f->>'name',200), f->>'path', NULLIF(f->>'size','')::bigint FROM jsonb_array_elements(p_files) f;
  UPDATE sch_works SET final = true, status = 'done', done_by = v_me, done_at = now() WHERE id = p_id;
  RETURN jsonb_build_object('ok', true, 'paths', v_paths);
END $fn$;

-- ── 전체 묶음 내려받기: 묶음 담당만 ──
-- 자료마다 가장 새것 하나만 넣는다: 확인이 끝난 올해본이 있으면 그것, 없으면 원본. (해마다 다시 올리지 않아도 이어지게)
CREATE OR REPLACE FUNCTION sch_work_export(p_dept text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT sch_work_is_keeper() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN jsonb_build_object(
    'school', (SELECT s.name FROM schools s WHERE s.id::text = v_sid),
    'teachers', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,''), 'dept', p.dept, 'dept_head', p.dept_role = 'head') ORDER BY t.name)
                            FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id WHERE t.school_id = v_sid AND t.approval IN ('auto','approved')), '[]'::jsonb),
    'works', COALESCE((SELECT jsonb_agg(sch_work_json(w) ORDER BY w.dept, w.created_at)
                         FROM sch_works w WHERE w.school_id = v_sid AND (p_dept IS NULL OR w.dept = p_dept)
                          AND (w.kind = 'orig' OR (w.kind = 'new' AND w.status = 'done'))
                          AND NOT EXISTS (SELECT 1 FROM sch_works n WHERE n.orig_id = w.id AND n.kind = 'new' AND n.status = 'done')), '[]'::jsonb));
END $fn$;

-- ── 올해본 한꺼번에 들이기: 묶음 담당만 ──
-- p_items = [{id, orig_id, title, dept, year, event, note, checks:[글], owner, files:[{name, path, size}]}]
--   · orig_id 는 원본이거나, 확인이 끝난 지난 올해본
--   · 파일 경로는 「<학교 id>/<이 올해본의 id>/…」
--   · 맡은 사람: owner(같은 학교 교사) → 없으면 (바꾸는 것이면) 앞선 올해본을 맡았던 사람 → 원본을 올린 사람(원본이 지난 올해본이면 그것을 맡았던 사람) → 묶음 담당
--   · 같은 원본·같은 학년도의 올해본이 이미 있으면: 아직 확인 전이면 새것으로 바꾸고(옛 파일 경로를 돌려줌), 확인이 끝났으면 건너뛴다.
CREATE OR REPLACE FUNCTION sch_work_import(p_items jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); it jsonb; o sch_works; old sch_works;
        v_id uuid; v_orig uuid; v_owner uuid; v_prev uuid; v_dept text; v_year int; v_in int := 0; v_skip jsonb := '[]'::jsonb; v_bad jsonb := '[]'::jsonb; v_old jsonb := '[]'::jsonb; v_drop jsonb := '[]'::jsonb;
BEGIN
  IF NOT sch_work_is_keeper() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF jsonb_typeof(COALESCE(p_items,'null'::jsonb)) <> 'array' OR jsonb_array_length(p_items) > 500 THEN RETURN jsonb_build_object('ok', false, 'reason', 'items'); END IF;
  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    BEGIN
      v_id := (it->>'id')::uuid; v_orig := NULLIF(it->>'orig_id','')::uuid; v_year := (it->>'year')::int;
    EXCEPTION WHEN others THEN v_bad := v_bad || jsonb_build_array(COALESCE(it->>'title','')); CONTINUE; END;
    o := NULL; v_prev := NULL;
    IF v_orig IS NOT NULL THEN SELECT * INTO o FROM sch_works WHERE id = v_orig AND school_id = v_sid AND (kind = 'orig' OR (kind = 'new' AND status = 'done')); IF NOT FOUND THEN v_orig := NULL; o := NULL; END IF; END IF;
    v_dept := COALESCE(NULLIF(it->>'dept',''), o.dept);
    IF v_id IS NULL OR btrim(COALESCE(it->>'title','')) = '' OR COALESCE(v_dept,'') !~ '^[a-z]{2,20}$' OR v_year IS NULL OR v_year < 2000 OR v_year > 2100
       OR NOT sch_work_files_ok(v_sid, v_id, it->'files') OR jsonb_typeof(COALESCE(it->'checks','[]'::jsonb)) <> 'array'
       OR EXISTS (SELECT 1 FROM sch_works x WHERE x.id = v_id) THEN
      v_bad := v_bad || jsonb_build_array(COALESCE(it->>'title','')); v_drop := v_drop || COALESCE((SELECT jsonb_agg(f->>'path') FROM jsonb_array_elements(CASE WHEN jsonb_typeof(it->'files')='array' THEN it->'files' ELSE '[]'::jsonb END) f), '[]'::jsonb); CONTINUE;
    END IF;
    IF v_orig IS NOT NULL THEN
      SELECT * INTO old FROM sch_works WHERE school_id = v_sid AND kind = 'new' AND orig_id = v_orig AND year = v_year LIMIT 1;
      IF FOUND THEN
        IF old.status = 'done' THEN
          v_skip := v_skip || jsonb_build_array(it->>'title'); v_drop := v_drop || COALESCE((SELECT jsonb_agg(f->>'path') FROM jsonb_array_elements(COALESCE(it->'files','[]'::jsonb)) f), '[]'::jsonb); CONTINUE;
        END IF;
        v_old := v_old || COALESCE((SELECT jsonb_agg(f.path) FROM sch_work_files f WHERE f.work_id = old.id), '[]'::jsonb);
        v_prev := old.owner; DELETE FROM sch_works WHERE id = old.id;
      END IF;
    END IF;
    v_owner := (SELECT t.id FROM teachers t WHERE t.id::text = it->>'owner' AND t.school_id = v_sid AND t.approval IN ('auto','approved'));
    v_owner := COALESCE(v_owner, v_prev, (SELECT t.id FROM teachers t WHERE t.id = COALESCE(o.owner, o.created_by) AND t.school_id = v_sid AND t.approval IN ('auto','approved')), v_me);
    INSERT INTO sch_works (id, school_id, kind, orig_id, dept, title, note, year, event, checks, status, owner, created_by)
    VALUES (v_id, v_sid, 'new', v_orig, v_dept, left(btrim(it->>'title'),120), left(COALESCE(it->>'note',''),4000), v_year, left(COALESCE(it->>'event',''),120),
            COALESCE((SELECT jsonb_agg(left(c,300)) FROM jsonb_array_elements_text(COALESCE(it->'checks','[]'::jsonb)) c WHERE btrim(c) <> ''), '[]'::jsonb), 'check', v_owner, v_me);
    INSERT INTO sch_work_files (work_id, name, path, size)
    SELECT v_id, left(f->>'name',200), f->>'path', NULLIF(f->>'size','')::bigint FROM jsonb_array_elements(COALESCE(it->'files','[]'::jsonb)) f;
    v_in := v_in + 1;
  END LOOP;
  -- remove: 창고에서 지워도 되는 경로 (바뀐 옛 올해본의 파일 + 못 들인 항목의 파일)
  RETURN jsonb_build_object('ok', true, 'added', v_in, 'skipped', v_skip, 'bad', v_bad, 'remove', v_old || v_drop);
END $fn$;

REVOKE ALL ON FUNCTION sch_work_is_keeper(), sch_work_me(), sch_work_keeper_claim(), sch_work_keeper_give(uuid), sch_work_sees(uuid), sch_work_can_read(text),
  sch_work_files_json(uuid), sch_work_files_ok(text, uuid, jsonb), sch_work_add(uuid, text, text, int, text, jsonb, boolean), sch_work_json(sch_works),
  sch_work_list(), sch_work_todo(), sch_work_delete(uuid), sch_work_done(uuid, boolean), sch_work_export(text), sch_work_import(jsonb), sch_work_final(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_work_is_keeper(), sch_work_me(), sch_work_keeper_claim(), sch_work_keeper_give(uuid), sch_work_can_read(text),
  sch_work_add(uuid, text, text, int, text, jsonb, boolean), sch_work_list(), sch_work_todo(), sch_work_delete(uuid), sch_work_done(uuid, boolean),
  sch_work_export(text), sch_work_import(jsonb), sch_work_final(uuid, jsonb) TO authenticated;

-- ── 파일 창고 schoolwork (비공개, 한 파일 20MB) ──
-- 읽기: 그 파일이 달린 자료를 볼 수 있는 사람(올린 사람·맡은 사람·그 부서·묶음 담당)과 방금 올린 본인.
-- 올리기: 승인된 교사가 「자기 학교 id/<uuid>/…」 아래에만.  지우기: 올린 본인 또는 그 학교 묶음 담당.
DO $do$
BEGIN
  IF to_regclass('storage.objects') IS NOT NULL AND to_regclass('storage.buckets') IS NOT NULL THEN
    EXECUTE $p$INSERT INTO storage.buckets (id, name, public, file_size_limit) VALUES ('schoolwork', 'schoolwork', false, 20971520)
               ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = EXCLUDED.file_size_limit$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolwork_read" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolwork_read" ON storage.objects FOR SELECT TO authenticated
      USING (bucket_id = 'schoolwork' AND (owner = auth.uid() OR sch_work_can_read(name)))$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolwork_insert" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolwork_insert" ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'schoolwork' AND kedu_teacher_approved()
                  AND (storage.foldername(name))[1] = kedu_my_school_id()
                  AND (storage.foldername(name))[2] ~ '^[0-9a-f-]{36}$')$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolwork_delete" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolwork_delete" ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'schoolwork' AND (owner = auth.uid() OR (sch_work_is_keeper() AND (storage.foldername(name))[1] = kedu_my_school_id())))$p$;
  END IF;
END $do$;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_work_%';  → 17
--       SELECT id, public FROM storage.buckets WHERE id = 'schoolwork';  → 1행 · false
--       SELECT count(*) FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE 'schoolwork_%';  → 3
