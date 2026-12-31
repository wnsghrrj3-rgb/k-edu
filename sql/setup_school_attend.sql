-- ============================================================
-- 금성프로젝트(학교 업무) — 출근명부: 앱에 들어오면 그날 첫 접속 시각이 저절로 적힌다
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61). 여러 번 실행해도 된다.
-- 적는 것은 「누가 · 어느 날 · 처음 들어온 시각」뿐이다(위치·기기·IP 는 적지 않는다).
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;
-- 출장·연가·병가 표(sch_attend_note) — setup_school_attend_note.sql 과 같은 내용. 이 파일의 함수가 읽으므로 여기서도 만들어 둔다(있으면 그대로).
CREATE TABLE IF NOT EXISTS sch_attend_note (
  day        date NOT NULL,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  school_id  text NOT NULL,
  mark       text NOT NULL CHECK (mark IN ('출','연','병')),
  set_by     uuid REFERENCES teachers(id) ON DELETE SET NULL,
  set_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (day, teacher_id)
);
ALTER TABLE sch_attend_note ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_attend_note FROM anon, authenticated;
CREATE TABLE IF NOT EXISTS sch_attend (
  day        date NOT NULL,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  school_id  text NOT NULL,
  first_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (day, teacher_id)
);
CREATE INDEX IF NOT EXISTS sch_attend_school ON sch_attend (school_id, day);
ALTER TABLE sch_attend ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_attend FROM anon, authenticated;

-- 교감 확인: 그날 출근명부를 교감이 확인했다는 표시 (교감만 누를 수 있다. 한 번 더 누르면 푼다)
CREATE TABLE IF NOT EXISTS sch_attend_check (
  school_id  text NOT NULL,
  day        date NOT NULL,
  checked_by uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  checked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (school_id, day)
);
ALTER TABLE sch_attend_check ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_attend_check FROM anon, authenticated;

CREATE OR REPLACE FUNCTION sch_attend_today() RETURNS date LANGUAGE sql STABLE AS $fn$ SELECT (now() AT TIME ZONE 'Asia/Seoul')::date $fn$;

-- 앱에 들어올 때 부른다. 오늘 처음이면 적고, 이미 있으면 그대로 둔다.
CREATE OR REPLACE FUNCTION sch_attend_touch() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_day date := sch_attend_today(); v_at timestamptz; v_new boolean;
BEGIN
  INSERT INTO sch_attend (day, teacher_id, school_id) VALUES (v_day, v_me, kedu_my_school_id()) ON CONFLICT DO NOTHING;
  v_new := FOUND;
  SELECT first_at INTO v_at FROM sch_attend WHERE day = v_day AND teacher_id = v_me;
  RETURN jsonb_build_object('day', v_day, 'at', v_at, 'new', v_new);
END $fn$;

-- 그날 출근명부. 교감이 확인한다. 전체는 교감·교장·학교 관리자가 보고, 그 밖의 선생님은 자기 줄만 본다.
CREATE OR REPLACE FUNCTION sch_attend_day(p_day date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_day date := COALESCE(p_day, sch_attend_today()); v_all boolean;
BEGIN
  v_all := kedu_is_school_admin() OR kedu_is_admin() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position IN ('vice','principal'));
  RETURN jsonb_build_object('day', v_day, 'all', v_all,
    'can_confirm', (sch_check_all() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice')),
    'check', (SELECT jsonb_build_object('name', COALESCE(t.name,''), 'at', c.checked_at, 'vice', EXISTS (SELECT 1 FROM sch_people q WHERE q.teacher_id = c.checked_by AND q.position = 'vice')) FROM sch_attend_check c JOIN teachers t ON t.id = c.checked_by WHERE c.school_id = v_sid AND c.day = v_day),
    'rows', COALESCE((
    SELECT jsonb_agg(jsonb_build_object('name', COALESCE(t.name,''), 'position', COALESCE(p.position,'teacher'), 'dept', p.dept, 'dept_role', p.dept_role,
             'grade', p.grade, 'grade_head', COALESCE(p.grade_head,false), 'at', a.first_at,
             'mark', (SELECT n.mark FROM sch_attend_note n WHERE n.teacher_id = t.id AND n.day = v_day))
             ORDER BY CASE COALESCE(p.position,'teacher') WHEN 'principal' THEN 0 WHEN 'vice' THEN 1 ELSE 2 END, p.grade NULLS LAST, t.name)
      FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id LEFT JOIN sch_attend a ON a.teacher_id = t.id AND a.day = v_day
     WHERE t.school_id = v_sid AND t.approval IN ('auto','approved') AND (v_all OR t.id = v_me)), '[]'::jsonb));
END $fn$;

CREATE OR REPLACE FUNCTION sch_attend_confirm(p_day date, p_on boolean DEFAULT true) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT (sch_check_all() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice')) THEN RETURN jsonb_build_object('ok', false, 'reason', 'vice_only'); END IF;
  IF p_day IS NULL OR p_day > sch_attend_today() THEN RETURN jsonb_build_object('ok', false, 'reason', 'day'); END IF;
  IF p_on THEN
    INSERT INTO sch_attend_check (school_id, day, checked_by) VALUES (v_sid, p_day, v_me)
    ON CONFLICT (school_id, day) DO UPDATE SET checked_by = v_me, checked_at = now();
  ELSE
    DELETE FROM sch_attend_check WHERE school_id = v_sid AND day = p_day;
  END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

REVOKE ALL ON FUNCTION sch_attend_touch(), sch_attend_day(date), sch_attend_confirm(date,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_attend_touch(), sch_attend_day(date), sch_attend_confirm(date,boolean) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_attend_%';  → 4
