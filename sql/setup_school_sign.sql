-- ============================================================
-- 금성프로젝트(학교 업무) — 결재 (교사 → 학년부장 → 교감 → 교장)
-- 문서(주간 학습 계획, 수학박사 등)를 올리면 결재선이 차례로 승인하거나 반려한다.
-- 표 2개 모두 RLS 켜고 정책 없음 → 아래 함수로만 드나든다. 여러 번 실행해도 된다.
-- 먼저 있어야 하는 것: teachers, schools, cw_my_teacher_id(), kedu_my_school_id(), kedu_is_school_admin(), kedu_is_admin(), kedu_teacher_approved()
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;

CREATE TABLE IF NOT EXISTS sch_sign_roles (
  school_id  text NOT NULL,
  role       text NOT NULL CHECK (role IN ('head','vice','principal')),
  grade      int  NOT NULL DEFAULT 0,          -- 학년부장만 1~6, 교감·교장은 0
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  PRIMARY KEY (school_id, role, grade)
);
CREATE TABLE IF NOT EXISTS sch_sign_docs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  kind       text NOT NULL,                    -- weekly, mathdr …
  key        text NOT NULL,                    -- 같은 문서를 가리키는 열쇠 (예: 2027:2-10:g1)
  title      text NOT NULL,
  grade      int  NOT NULL DEFAULT 0,
  body       jsonb NOT NULL DEFAULT '{}'::jsonb,
  status     text NOT NULL DEFAULT 'going' CHECK (status IN ('going','done','returned','withdrawn')),
  step       int  NOT NULL DEFAULT 0,          -- line 에서 지금 차례인 칸
  line       jsonb NOT NULL DEFAULT '[]'::jsonb, -- [{role,label,teacher,name,at,act,note}]
  created_by uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, kind, key)
);
CREATE INDEX IF NOT EXISTS sch_sign_docs_school ON sch_sign_docs (school_id, status, updated_at DESC);
ALTER TABLE sch_sign_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_sign_docs  ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_sign_roles, sch_sign_docs FROM anon, authenticated;

-- 우리 학교 승인 교사인지 확인하고 내 교사 id 를 돌려준다
CREATE OR REPLACE FUNCTION sch_sign_me() RETURNS uuid
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF cw_my_teacher_id() IS NULL OR kedu_my_school_id() IS NULL OR NOT kedu_teacher_approved() THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN cw_my_teacher_id();
END $fn$;

-- 문서 한 건을 화면에 줄 모양으로
CREATE OR REPLACE FUNCTION sch_sign_json(d sch_sign_docs, p_body boolean) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT jsonb_build_object('id', d.id, 'kind', d.kind, 'key', d.key, 'title', d.title, 'grade', d.grade,
    'status', d.status, 'step', d.step, 'line', d.line, 'updated_at', d.updated_at,
    'author', d.created_by, 'author_name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = d.created_by),
    'mine', d.created_by = cw_my_teacher_id(),
    'my_turn', d.status = 'going' AND (d.line -> d.step ->> 'teacher')::uuid = cw_my_teacher_id())
    || CASE WHEN p_body THEN jsonb_build_object('body', d.body) ELSE '{}'::jsonb END
$fn$;

-- ── 결재선(학년부장·교감·교장) 보기 / 정하기 ──
CREATE OR REPLACE FUNCTION sch_sign_roles_get() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN jsonb_build_object('me', v_me, 'can_set', kedu_is_school_admin() OR kedu_is_admin(),
    'roles', COALESCE((SELECT jsonb_agg(jsonb_build_object('role', r.role, 'grade', r.grade, 'teacher', r.teacher_id, 'name', COALESCE(t.name,'')) ORDER BY r.role, r.grade)
                         FROM sch_sign_roles r JOIN teachers t ON t.id = r.teacher_id WHERE r.school_id = v_sid), '[]'::jsonb),
    'teachers', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,'')) ORDER BY t.name)
                         FROM teachers t WHERE t.school_id = v_sid AND t.approval IN ('auto','approved')), '[]'::jsonb));
END $fn$;

CREATE OR REPLACE FUNCTION sch_sign_roles_set(p jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int;
BEGIN
  IF NOT (kedu_is_school_admin() OR kedu_is_admin()) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM sch_sign_roles WHERE school_id = v_sid;
  INSERT INTO sch_sign_roles (school_id, role, grade, teacher_id)
  SELECT v_sid, x->>'role', CASE WHEN x->>'role' = 'head' THEN (x->>'grade')::int ELSE 0 END, (x->>'teacher')::uuid
    FROM jsonb_array_elements(p) x
   WHERE x->>'role' IN ('head','vice','principal') AND COALESCE(x->>'teacher','') <> ''
     AND (x->>'role' <> 'head' OR (x->>'grade')::int BETWEEN 1 AND 6)
     AND EXISTS (SELECT 1 FROM teachers t WHERE t.id = (x->>'teacher')::uuid AND t.school_id = v_sid AND t.approval IN ('auto','approved'))
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;

-- ── 문서 보기 ──
CREATE OR REPLACE FUNCTION sch_sign_get(p_kind text, p_key text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); d sch_sign_docs;
BEGIN
  SELECT * INTO d FROM sch_sign_docs WHERE school_id = kedu_my_school_id() AND kind = p_kind AND key = p_key;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF d.kind = 'submit' AND NOT sch_check_all() AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) l WHERE l->>'teacher' = v_me::text) THEN RETURN NULL; END IF;
  RETURN sch_sign_json(d, true);
END $fn$;

CREATE OR REPLACE FUNCTION sch_sign_by_id(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); d sch_sign_docs;
BEGIN
  SELECT * INTO d FROM sch_sign_docs WHERE id = p_id AND school_id = kedu_my_school_id();
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF d.kind = 'submit' AND NOT sch_check_all() AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) l WHERE l->>'teacher' = v_me::text) THEN RETURN NULL; END IF;
  RETURN sch_sign_json(d, true);
END $fn$;

CREATE OR REPLACE FUNCTION sch_sign_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN jsonb_build_object(
    'all', CASE WHEN sch_check_all() THEN COALESCE((SELECT jsonb_agg(x.j) FROM (SELECT sch_sign_json(d, false) j FROM sch_sign_docs d
                       WHERE d.school_id = v_sid AND d.status <> 'withdrawn' ORDER BY d.updated_at DESC LIMIT 200) x), '[]'::jsonb) END,
    'todo', COALESCE((SELECT jsonb_agg(sch_sign_json(d, false) ORDER BY d.updated_at) FROM sch_sign_docs d
                       WHERE d.school_id = v_sid AND d.status = 'going' AND (d.line -> d.step ->> 'teacher')::uuid = v_me), '[]'::jsonb),
    'mine', COALESCE((SELECT jsonb_agg(sch_sign_json(d, false) ORDER BY d.updated_at DESC) FROM sch_sign_docs d
                       WHERE d.school_id = v_sid AND d.created_by = v_me AND d.status IN ('going','returned')), '[]'::jsonb),
    'done', COALESCE((SELECT jsonb_agg(x.j) FROM (SELECT sch_sign_json(d, false) j FROM sch_sign_docs d
                       WHERE d.school_id = v_sid AND d.status = 'done'
                         AND (d.created_by = v_me OR EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) s WHERE (s->>'teacher')::uuid = v_me))
                       ORDER BY d.updated_at DESC LIMIT 60) x), '[]'::jsonb));
END $fn$;

-- ── 올리기 (처음 올리기 · 반려된 것 고쳐 다시 올리기) ──
-- 결재선 = 올린 교사 → 그 학년 학년부장 → 교감 → 교장. 올린 사람이 그 자리를 함께 맡고 있으면 그 칸은 건너뛴다.
CREATE OR REPLACE FUNCTION sch_sign_submit(p_kind text, p_key text, p_title text, p_grade int, p_body jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); d sch_sign_docs; v_line jsonb; v_step int := 1;
        v_head uuid; v_vice uuid; v_prin uuid; v_miss text := '';
BEGIN
  IF length(p_body::text) > 600000 THEN RETURN jsonb_build_object('ok', false, 'reason', 'too_big'); END IF;
  IF p_kind = 'jubeon' AND NOT sch_jubeon_writer(p_key) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_writer'); END IF;
  IF p_kind = 'weekly' AND NOT sch_weekly_writer(p_key) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_writer'); END IF;
  IF p_kind IN ('jubeon','weekly') THEN   -- 학년부장 자리에: 주번일지는 안전생활부장, 학습계획표는 연구부장
    SELECT p.teacher_id INTO v_head FROM sch_people p JOIN teachers t ON t.id = p.teacher_id
     WHERE p.school_id = v_sid AND t.school_id = v_sid AND p.dept = CASE WHEN p_kind = 'weekly' THEN 'yeongu' ELSE 'anjeon' END AND p.dept_role = 'head' ORDER BY p.updated_at DESC LIMIT 1;
  ELSE
    SELECT teacher_id INTO v_head FROM sch_sign_roles WHERE school_id = v_sid AND role = 'head' AND grade = p_grade;
  END IF;
  SELECT teacher_id INTO v_vice FROM sch_sign_roles WHERE school_id = v_sid AND role = 'vice';
  SELECT teacher_id INTO v_prin FROM sch_sign_roles WHERE school_id = v_sid AND role = 'principal';
  IF v_head IS NULL THEN v_miss := v_miss || CASE p_kind WHEN 'jubeon' THEN '안전생활부장 ' WHEN 'weekly' THEN '연구부장 ' ELSE p_grade || '학년 학년부장 ' END; END IF;
  IF v_vice IS NULL THEN v_miss := v_miss || '교감 '; END IF;
  IF v_prin IS NULL THEN v_miss := v_miss || '교장 '; END IF;
  IF v_miss <> '' THEN RETURN jsonb_build_object('ok', false, 'reason', 'no_line', 'missing', btrim(v_miss)); END IF;

  SELECT * INTO d FROM sch_sign_docs WHERE school_id = v_sid AND kind = p_kind AND key = p_key FOR UPDATE;
  IF FOUND AND d.status IN ('going','done') THEN RETURN jsonb_build_object('ok', false, 'reason', 'state'); END IF;
  IF FOUND AND d.created_by <> v_me AND d.status = 'returned' THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_author'); END IF;

  SELECT jsonb_agg(jsonb_build_object('role', x.role, 'label', x.label, 'teacher', x.tid,
           'name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = x.tid),
           'at', CASE WHEN x.tid = v_me THEN now() END, 'act', CASE WHEN x.tid = v_me THEN 'ok' END, 'note', NULL) ORDER BY x.n)
    INTO v_line
    FROM (VALUES (0,'author','작성',v_me),(1,'head',CASE p_kind WHEN 'jubeon' THEN '부장' WHEN 'weekly' THEN '연구부장' ELSE '학년부장' END,v_head),(2,'vice','교감',v_vice),(3,'principal','교장',v_prin)) AS x(n,role,label,tid);
  -- 올린 사람이 맡은 칸은 이미 승인된 것으로 두고, 처음으로 남이 맡은 칸이 차례
  SELECT COALESCE(min(i), 4) INTO v_step FROM generate_series(0,3) i WHERE (v_line -> i ->> 'act') IS NULL;

  IF d.id IS NULL THEN
    INSERT INTO sch_sign_docs (school_id, kind, key, title, grade, body, status, step, line, created_by)
    VALUES (v_sid, p_kind, p_key, left(p_title, 120), p_grade, p_body, CASE WHEN v_step >= 4 THEN 'done' ELSE 'going' END, LEAST(v_step,3), v_line, v_me)
    RETURNING * INTO d;
  ELSE
    UPDATE sch_sign_docs SET title = left(p_title,120), grade = p_grade, body = p_body, status = CASE WHEN v_step >= 4 THEN 'done' ELSE 'going' END,
           step = LEAST(v_step,3), line = v_line, created_by = v_me, updated_at = now() WHERE id = d.id RETURNING * INTO d;
  END IF;
  RETURN jsonb_build_object('ok', true, 'doc', sch_sign_json(d, true));
END $fn$;

-- ── 승인 / 반려 (지금 차례인 사람만) ──
CREATE OR REPLACE FUNCTION sch_sign_act(p_id uuid, p_action text, p_note text DEFAULT '') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); d sch_sign_docs; v_next int;
BEGIN
  SELECT * INTO d FROM sch_sign_docs WHERE id = p_id AND school_id = kedu_my_school_id() FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'doc'); END IF;
  IF d.status <> 'going' OR (d.line -> d.step ->> 'teacher')::uuid <> v_me THEN RETURN jsonb_build_object('ok', false, 'reason', 'turn'); END IF;
  IF p_action NOT IN ('ok','return') THEN RETURN jsonb_build_object('ok', false, 'reason', 'action'); END IF;
  d.line := jsonb_set(d.line, ARRAY[d.step::text], (d.line -> d.step) || jsonb_build_object('at', now(), 'act', p_action, 'note', NULLIF(left(COALESCE(p_note,''), 500), '')));
  IF p_action = 'return' THEN
    UPDATE sch_sign_docs SET line = d.line, status = 'returned', updated_at = now() WHERE id = d.id RETURNING * INTO d;
  ELSE
    -- 같은 사람이 뒤 칸도 맡고 있으면 함께 승인
    v_next := d.step + 1;
    WHILE v_next <= 3 AND (d.line -> v_next ->> 'teacher')::uuid = v_me LOOP
      d.line := jsonb_set(d.line, ARRAY[v_next::text], (d.line -> v_next) || jsonb_build_object('at', now(), 'act', 'ok'));
      v_next := v_next + 1;
    END LOOP;
    UPDATE sch_sign_docs SET line = d.line, step = LEAST(v_next,3), status = CASE WHEN v_next > 3 THEN 'done' ELSE 'going' END, updated_at = now()
     WHERE id = d.id RETURNING * INTO d;
  END IF;
  RETURN jsonb_build_object('ok', true, 'doc', sch_sign_json(d, true));
END $fn$;

-- ── 거두기 (올린 사람이, 아직 끝나지 않은 문서를) ──
CREATE OR REPLACE FUNCTION sch_sign_withdraw(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); d sch_sign_docs;
BEGIN
  SELECT * INTO d FROM sch_sign_docs WHERE id = p_id AND school_id = kedu_my_school_id() FOR UPDATE;
  IF NOT FOUND OR d.created_by <> v_me THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_author'); END IF;
  IF d.status NOT IN ('going','returned') THEN RETURN jsonb_build_object('ok', false, 'reason', 'state'); END IF;
  UPDATE sch_sign_docs SET status = 'withdrawn', updated_at = now() WHERE id = d.id RETURNING * INTO d;
  RETURN jsonb_build_object('ok', true, 'doc', sch_sign_json(d, true));
END $fn$;

REVOKE ALL ON FUNCTION sch_sign_me(), sch_sign_json(sch_sign_docs, boolean), sch_sign_roles_get(), sch_sign_roles_set(jsonb), sch_sign_get(text,text),
  sch_sign_by_id(uuid), sch_sign_list(), sch_sign_submit(text,text,text,int,jsonb), sch_sign_act(uuid,text,text), sch_sign_withdraw(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_sign_roles_get(), sch_sign_roles_set(jsonb), sch_sign_get(text,text), sch_sign_by_id(uuid), sch_sign_list(),
  sch_sign_submit(text,text,text,int,jsonb), sch_sign_act(uuid,text,text), sch_sign_withdraw(uuid) TO authenticated;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_sign_%';  → 10
