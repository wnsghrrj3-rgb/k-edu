-- ============================================================
-- 금성프로젝트(학교 업무) — 학년·반 배정표와 아이 명단
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61). 여러 번 실행해도 된다.
--   · 배정표 sch_class: 학년도별. klass 가 반 이름이면 담임, '*' 이면 학년부장, '+1' '+2' … 는 담임 말고 그 학년에 속한 선생님.
--     이번 학년도 것은 구성원(맡은 학년·학년부장)과 결재선에 바로 반영되고, 다음 학년도 것은 3월 1일 뒤 누군가 처음 화면을 열 때 반영된다.
--   · 명단 sch_class_kids: 학교 관리자와 그 반 담임만 읽고 고친다. 번호는 한번 정하면 바꾸지 않는다(기록부 점수가 번호에 달려 있다).
-- ============================================================
CREATE TABLE IF NOT EXISTS sch_class (
  school_id  text NOT NULL,
  year       int  NOT NULL,
  grade      int  NOT NULL CHECK (grade BETWEEN 1 AND 6),
  klass      text NOT NULL,
  name       text NOT NULL,
  teacher_id uuid REFERENCES teachers(id) ON DELETE SET NULL,
  PRIMARY KEY (school_id, year, grade, klass)
);
CREATE TABLE IF NOT EXISTS sch_class_kids (
  school_id text NOT NULL,
  year      int  NOT NULL,
  grade     int  NOT NULL,
  klass     text NOT NULL,
  num       int  NOT NULL,
  name      text NOT NULL,
  out       boolean NOT NULL DEFAULT false,
  PRIMARY KEY (school_id, year, grade, klass, num)
);
CREATE TABLE IF NOT EXISTS sch_class_done (school_id text PRIMARY KEY, year int NOT NULL);
ALTER TABLE sch_class      ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_class_kids ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_class_done ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_class, sch_class_kids, sch_class_done FROM anon, authenticated;

CREATE OR REPLACE FUNCTION sch_class_year() RETURNS int
LANGUAGE sql STABLE AS $fn$ SELECT extract(year FROM (now() AT TIME ZONE 'Asia/Seoul') - interval '2 months')::int $fn$;

CREATE OR REPLACE FUNCTION sch_class_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND (kedu_is_school_admin() OR kedu_is_admin())
$fn$;

-- 이름을 가입한 선생님과 잇는다 (같은 이름이 둘이면 잇지 않는다). 새로 이은 수를 돌려준다.
CREATE OR REPLACE FUNCTION sch_class_link(p_sid text, p_year int) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_n int;
BEGIN
  UPDATE sch_class c SET teacher_id = m.id
    FROM (SELECT btrim(t.name) AS name, (array_agg(t.id))[1] AS id FROM teachers t WHERE t.school_id = p_sid AND t.approval IN ('auto','approved') GROUP BY btrim(t.name) HAVING count(*) = 1) m
   WHERE c.school_id = p_sid AND c.year = p_year AND c.teacher_id IS NULL AND m.name = c.name;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;

-- 배정표를 구성원과 결재선에 반영
CREATE OR REPLACE FUNCTION sch_class_apply(p_sid text, p_year int) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  UPDATE sch_people p SET grade = NULL, grade_head = false, updated_at = now()
   WHERE p.school_id = p_sid AND p.grade IS NOT NULL
     AND (p.grade IN (SELECT c.grade FROM sch_class c WHERE c.school_id = p_sid AND c.year = p_year)
       OR p.teacher_id IN (SELECT c.teacher_id FROM sch_class c WHERE c.school_id = p_sid AND c.teacher_id IS NOT NULL));
  INSERT INTO sch_people (teacher_id, school_id, grade, grade_head, updated_at)
  SELECT c.teacher_id, p_sid, max(c.grade), bool_or(c.klass = '*'), now()
    FROM sch_class c WHERE c.school_id = p_sid AND c.year = p_year AND c.teacher_id IS NOT NULL GROUP BY c.teacher_id
  ON CONFLICT (teacher_id) DO UPDATE SET grade = EXCLUDED.grade, grade_head = EXCLUDED.grade_head, updated_at = now() WHERE sch_people.school_id = p_sid;
  DELETE FROM sch_sign_roles WHERE school_id = p_sid AND role = 'head';
  INSERT INTO sch_sign_roles (school_id, role, grade, teacher_id)
  SELECT DISTINCT ON (pp.grade) p_sid, 'head', pp.grade, pp.teacher_id
    FROM sch_people pp JOIN teachers t ON t.id = pp.teacher_id
   WHERE pp.school_id = p_sid AND pp.grade_head AND pp.grade IS NOT NULL AND t.approval IN ('auto','approved') ORDER BY pp.grade, t.name;
  INSERT INTO sch_class_done (school_id, year) VALUES (p_sid, p_year) ON CONFLICT (school_id) DO UPDATE SET year = EXCLUDED.year;
END $fn$;

-- 처음 화면이 열릴 때: 새 학년도로 넘어갔거나 새로 가입한 선생님이 있으면 반영하고, 내 학년·반을 돌려준다
CREATE OR REPLACE FUNCTION sch_class_sync() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year(); v_new int;
BEGIN
  IF EXISTS (SELECT 1 FROM sch_class WHERE school_id = v_sid AND year = v_y) THEN
    v_new := sch_class_link(v_sid, v_y);
    IF v_new > 0 OR NOT EXISTS (SELECT 1 FROM sch_class_done WHERE school_id = v_sid AND year = v_y) THEN PERFORM sch_class_apply(v_sid, v_y); END IF;
  END IF;
  RETURN (SELECT jsonb_build_object('year', v_y, 'grade', c.grade, 'klass', c.klass) FROM sch_class c
           WHERE c.school_id = v_sid AND c.year = v_y AND c.teacher_id = v_me AND c.klass !~ '^[*+]' LIMIT 1);
END $fn$;

CREATE OR REPLACE FUNCTION sch_class_get(p_year int) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_can boolean := sch_class_admin();
BEGIN
  RETURN jsonb_build_object('can_set', v_can, 'now', sch_class_year(),
    'rows', COALESCE((SELECT jsonb_agg(jsonb_build_object('grade', grade, 'klass', klass, 'name', name, 'linked', teacher_id IS NOT NULL, 'me', COALESCE(teacher_id = v_me, false)) ORDER BY grade, klass) FROM sch_class WHERE school_id = v_sid AND year = p_year), '[]'::jsonb),
    'counts', CASE WHEN v_can THEN COALESCE((SELECT jsonb_agg(jsonb_build_object('grade', k.grade, 'klass', k.klass, 'n', k.n)) FROM (SELECT grade, klass, count(*) FILTER (WHERE NOT out) n FROM sch_class_kids WHERE school_id = v_sid AND year = p_year GROUP BY grade, klass) k), '[]'::jsonb) END,
    'teachers', CASE WHEN v_can THEN COALESCE((SELECT jsonb_agg(btrim(t.name) ORDER BY t.name) FROM teachers t WHERE t.school_id = v_sid AND t.approval IN ('auto','approved') AND btrim(COALESCE(t.name,'')) <> ''), '[]'::jsonb) END);
END $fn$;

CREATE OR REPLACE FUNCTION sch_class_set(p_year int, p_rows jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT sch_class_admin() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_year NOT BETWEEN 2020 AND 2100 OR jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) > 200 THEN RETURN false; END IF;
  DELETE FROM sch_class WHERE school_id = v_sid AND year = p_year;
  INSERT INTO sch_class (school_id, year, grade, klass, name)
  SELECT v_sid, p_year, (x->>'grade')::int, left(btrim(x->>'klass'),10), left(btrim(x->>'name'),30) FROM jsonb_array_elements(p_rows) x
   WHERE (x->>'grade') ~ '^[1-6]$' AND btrim(COALESCE(x->>'klass','')) <> '' AND btrim(COALESCE(x->>'name','')) <> ''
  ON CONFLICT DO NOTHING;
  PERFORM sch_class_link(v_sid, p_year);
  IF p_year = sch_class_year() THEN PERFORM sch_class_apply(v_sid, p_year); END IF;
  RETURN true;
END $fn$;

-- ── 아이 명단 ──
CREATE OR REPLACE FUNCTION sch_kids_can(p_year int, p_grade int, p_klass text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT sch_class_admin() OR EXISTS (SELECT 1 FROM sch_class c WHERE c.school_id = kedu_my_school_id() AND c.year = p_year AND c.grade = p_grade AND c.klass = p_klass
    AND c.klass !~ '^[*+]' AND c.teacher_id = cw_my_teacher_id() AND kedu_teacher_approved())
$fn$;
CREATE OR REPLACE FUNCTION sch_kids_get(p_year int, p_grade int, p_klass text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  IF NOT sch_kids_can(p_year, p_grade, p_klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('n', num, 'name', name) || CASE WHEN out THEN '{"out":true}'::jsonb ELSE '{}'::jsonb END ORDER BY num)
    FROM sch_class_kids WHERE school_id = kedu_my_school_id() AND year = p_year AND grade = p_grade AND klass = p_klass), '[]'::jsonb);
END $fn$;
-- 내가 담임인 반과 그 명단 (기록부가 쓴다). 담임이 아니면 NULL
CREATE OR REPLACE FUNCTION sch_kids_mine(p_year int) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); c sch_class;
BEGIN
  SELECT * INTO c FROM sch_class WHERE school_id = kedu_my_school_id() AND year = p_year AND teacher_id = v_me AND klass !~ '^[*+]' LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('grade', c.grade::text, 'klass', c.klass, 'kids', sch_kids_get(p_year, c.grade, c.klass));
END $fn$;
-- p_mode: 'add' 더하기만 · 'sync' 새 명단에 맞춤(같은 이름은 번호 그대로, 없는 아이는 줄 긋기, 새 아이는 더함) · 'new' 통째로 새로
CREATE OR REPLACE FUNCTION sch_kids_set(p_year int, p_rows jsonb, p_mode text) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); k record; r record; v_used int[]; v_n int; v_c int := 0;
BEGIN
  IF p_year NOT BETWEEN 2020 AND 2100 OR p_mode NOT IN ('add','sync','new') OR jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) > 3000 THEN RETURN -1; END IF;
  FOR k IN SELECT DISTINCT (x->>'grade')::int AS grade, left(btrim(x->>'klass'),10) AS klass FROM jsonb_array_elements(p_rows) x WHERE (x->>'grade') ~ '^[1-6]$' AND btrim(COALESCE(x->>'klass','')) !~ '^([*+]|$)' LOOP
    IF NOT sch_kids_can(p_year, k.grade, k.klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
    IF p_mode = 'new' THEN DELETE FROM sch_class_kids WHERE school_id = v_sid AND year = p_year AND grade = k.grade AND klass = k.klass; END IF;
    v_used := '{}';
    FOR r IN SELECT left(btrim(x->>'name'),30) AS name, CASE WHEN (x->>'num') ~ '^[0-9]{1,3}$' THEN (x->>'num')::int END AS num FROM jsonb_array_elements(p_rows) WITH ORDINALITY q(x, i)
              WHERE x->>'grade' = k.grade::text AND left(btrim(x->>'klass'),10) = k.klass AND btrim(COALESCE(x->>'name','')) <> '' ORDER BY q.i LOOP
      v_n := NULL;
      IF p_mode = 'sync' THEN
        SELECT s.num INTO v_n FROM sch_class_kids s WHERE s.school_id = v_sid AND s.year = p_year AND s.grade = k.grade AND s.klass = k.klass AND s.name = r.name AND s.num <> ALL (v_used)
         ORDER BY (s.num = r.num) DESC NULLS LAST, s.num LIMIT 1;
      END IF;
      IF v_n IS NOT NULL THEN UPDATE sch_class_kids SET out = false WHERE school_id = v_sid AND year = p_year AND grade = k.grade AND klass = k.klass AND num = v_n;
      ELSE
        v_n := r.num;
        IF v_n IS NULL OR v_n < 1 OR EXISTS (SELECT 1 FROM sch_class_kids s WHERE s.school_id = v_sid AND s.year = p_year AND s.grade = k.grade AND s.klass = k.klass AND s.num = v_n) THEN
          SELECT COALESCE(max(s.num),0) + 1 INTO v_n FROM sch_class_kids s WHERE s.school_id = v_sid AND s.year = p_year AND s.grade = k.grade AND s.klass = k.klass;
        END IF;
        INSERT INTO sch_class_kids (school_id, year, grade, klass, num, name) VALUES (v_sid, p_year, k.grade, k.klass, v_n, r.name);
      END IF;
      v_used := v_used || v_n; v_c := v_c + 1;
    END LOOP;
    IF p_mode = 'sync' THEN UPDATE sch_class_kids SET out = true WHERE school_id = v_sid AND year = p_year AND grade = k.grade AND klass = k.klass AND num <> ALL (v_used); END IF;
  END LOOP;
  RETURN v_c;
END $fn$;
CREATE OR REPLACE FUNCTION sch_kids_out(p_year int, p_grade int, p_klass text, p_num int, p_out boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  IF NOT sch_kids_can(p_year, p_grade, p_klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE sch_class_kids SET out = p_out WHERE school_id = kedu_my_school_id() AND year = p_year AND grade = p_grade AND klass = p_klass AND num = p_num;
  RETURN FOUND;
END $fn$;

REVOKE ALL ON FUNCTION sch_class_year(), sch_class_admin(), sch_class_link(text,int), sch_class_apply(text,int), sch_class_sync(), sch_class_get(int), sch_class_set(int,jsonb),
  sch_kids_can(int,int,text), sch_kids_get(int,int,text), sch_kids_mine(int), sch_kids_set(int,jsonb,text), sch_kids_out(int,int,text,int,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_class_sync(), sch_class_get(int), sch_class_set(int,jsonb), sch_kids_get(int,int,text), sch_kids_mine(int), sch_kids_set(int,jsonb,text), sch_kids_out(int,int,text,int,boolean) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_class_%' OR proname LIKE 'sch_kids_%';  → 12
