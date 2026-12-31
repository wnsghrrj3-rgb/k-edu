-- ============================================================
-- 금성프로젝트(학교 업무) — 처음 설정: 내 학년·반, 우리 반 명단, 내 업무 (준호 2026-12-31)
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61) · setup_school_class.sql(#71). 여러 번 실행해도 된다.
--   · 선생님이 처음 들어오면 설정 화면(/school/setup/)이 먼저 뜬다. 학년도가 바뀌면(3월) 다시 한 번 뜬다.
--   · 학년·반은 본인이 고른다. 다른 선생님이 이미 담임인 반은 못 고른다(학교 관리자가 배정표에서 바꾼다).
--   · 부장·교감·교장은 여기서 못 정한다 — 학교 관리자가 구성원 설정과 배정표에서 정한다.
--   · 명단은 있던 sch_kids_set(그 반 담임만)으로 넣는다. 여기에는 「내 업무」로 고른 것만 둔다.
-- ============================================================
CREATE TABLE IF NOT EXISTS sch_setup (
  teacher_id uuid PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  school_id  text NOT NULL,
  year       int  NOT NULL,
  tasks      jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE sch_setup ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_setup FROM anon, authenticated;

-- 내 설정: 이번 학년도 설정을 마쳤는지, 고른 업무, 내 반과 아이 수, 반마다 담임이 있는지(이름은 주지 않는다)
CREATE OR REPLACE FUNCTION sch_setup_get() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year(); s sch_setup; c sch_class;
BEGIN
  SELECT * INTO s FROM sch_setup WHERE teacher_id = v_me;
  SELECT * INTO c FROM sch_class WHERE school_id = v_sid AND year = v_y AND teacher_id = v_me AND klass !~ '^[*+]' LIMIT 1;
  RETURN jsonb_build_object('year', v_y, 'done', COALESCE(s.year = v_y AND s.school_id = v_sid, false), 'tasks', COALESCE(s.tasks, '[]'::jsonb),
    'grade', c.grade, 'klass', c.klass,
    'kids', (SELECT count(*) FROM sch_class_kids k WHERE k.school_id = v_sid AND k.year = v_y AND k.grade = c.grade AND k.klass = c.klass AND NOT k.out),
    'admin', sch_class_admin(),
    'classes', COALESCE((SELECT jsonb_agg(jsonb_build_object('grade', x.grade, 'klass', x.klass, 'me', COALESCE(x.teacher_id = v_me, false)) ORDER BY x.grade, x.klass)
                 FROM sch_class x WHERE x.school_id = v_sid AND x.year = v_y AND x.klass !~ '^[*+]'), '[]'::jsonb));
END $fn$;

-- 내 반 정하기. p_grade 가 NULL 이면 담임이 아님(내 담임 줄을 지운다). 이미 다른 선생님 반이면 {ok:false, why:'taken'}
CREATE OR REPLACE FUNCTION sch_setup_class(p_grade int, p_klass text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year(); v_name text; v_k text := left(btrim(regexp_replace(COALESCE(p_klass,''), '반$', '')), 10); c sch_class;
BEGIN
  IF v_sid IS NULL THEN RETURN jsonb_build_object('ok', false, 'why', 'school'); END IF;
  SELECT btrim(COALESCE(name,'')) INTO v_name FROM teachers WHERE id = v_me;
  IF p_grade IS NULL THEN
    DELETE FROM sch_class WHERE school_id = v_sid AND year = v_y AND teacher_id = v_me AND klass !~ '^[*+]';
    IF FOUND THEN PERFORM sch_class_apply(v_sid, v_y); END IF;
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF p_grade NOT BETWEEN 1 AND 6 OR v_k = '' OR v_k ~ '^[*+]' OR COALESCE(v_name,'') = '' THEN RETURN jsonb_build_object('ok', false, 'why', 'bad'); END IF;
  SELECT * INTO c FROM sch_class WHERE school_id = v_sid AND year = v_y AND grade = p_grade AND klass = v_k;
  IF FOUND AND c.teacher_id IS DISTINCT FROM v_me AND NOT (c.teacher_id IS NULL AND btrim(c.name) = v_name) THEN RETURN jsonb_build_object('ok', false, 'why', 'taken'); END IF;
  IF FOUND AND c.teacher_id = v_me THEN RETURN jsonb_build_object('ok', true); END IF;
  DELETE FROM sch_class WHERE school_id = v_sid AND year = v_y AND teacher_id = v_me AND klass !~ '^[*+]';
  INSERT INTO sch_class (school_id, year, grade, klass, name, teacher_id) VALUES (v_sid, v_y, p_grade, v_k, v_name, v_me)
  ON CONFLICT (school_id, year, grade, klass) DO UPDATE SET name = EXCLUDED.name, teacher_id = EXCLUDED.teacher_id;
  PERFORM sch_class_apply(v_sid, v_y);
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- 내 업무 저장 (이번 학년도 설정을 마친 것으로 적는다)
CREATE OR REPLACE FUNCTION sch_setup_set(p_tasks jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_t jsonb;
BEGIN
  IF v_sid IS NULL OR jsonb_typeof(p_tasks) IS DISTINCT FROM 'array' OR jsonb_array_length(p_tasks) > 40 THEN RETURN false; END IF;
  SELECT COALESCE(jsonb_agg(DISTINCT x), '[]'::jsonb) INTO v_t FROM jsonb_array_elements_text(p_tasks) x WHERE x ~ '^[a-z0-9_]{1,24}$';
  INSERT INTO sch_setup (teacher_id, school_id, year, tasks) VALUES (v_me, v_sid, sch_class_year(), v_t)
  ON CONFLICT (teacher_id) DO UPDATE SET school_id = EXCLUDED.school_id, year = EXCLUDED.year, tasks = EXCLUDED.tasks, updated_at = now();
  RETURN true;
END $fn$;

REVOKE ALL ON FUNCTION sch_setup_get(), sch_setup_class(int,text), sch_setup_set(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_setup_get(), sch_setup_class(int,text), sch_setup_set(jsonb) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_setup_%';  → 3
