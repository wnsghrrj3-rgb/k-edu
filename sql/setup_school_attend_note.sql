-- ============================================================
-- 금성프로젝트(학교 업무) — 출근명부에 출장·연가·병가 표시(교감이 적는다) + 월별 보기
-- 먼저: setup_school_attend.sql(#63). 월별 보기(#73)를 안 돌렸어도 이것 하나면 된다. 여러 번 실행해도 된다.
-- 까닭은 전체 명부를 보는 사람(교감·교장·학교 관리자)과 본인에게만 보인다. 앞날도 미리 적을 수 있다.
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;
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

-- p_mark 가 비어 있으면 지운다
CREATE OR REPLACE FUNCTION sch_attend_mark(p_day date, p_teacher uuid, p_mark text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT (sch_check_all() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice')) THEN RETURN jsonb_build_object('ok', false, 'reason', 'vice_only'); END IF;
  IF p_day IS NULL OR p_day NOT BETWEEN sch_attend_today() - 800 AND sch_attend_today() + 400 OR COALESCE(p_mark,'') NOT IN ('','출','연','병')
     OR NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = p_teacher AND t.school_id = v_sid) THEN RETURN jsonb_build_object('ok', false, 'reason', 'bad'); END IF;
  IF COALESCE(p_mark,'') = '' THEN DELETE FROM sch_attend_note WHERE day = p_day AND teacher_id = p_teacher;
  ELSE
    INSERT INTO sch_attend_note (day, teacher_id, school_id, mark, set_by) VALUES (p_day, p_teacher, v_sid, p_mark, v_me)
    ON CONFLICT (day, teacher_id) DO UPDATE SET mark = EXCLUDED.mark, school_id = v_sid, set_by = v_me, set_at = now();
  END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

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

CREATE OR REPLACE FUNCTION sch_attend_month(p_month date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_all boolean;
        v_vice boolean := (sch_check_all() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice'));
        v_from date := date_trunc('month', COALESCE(p_month, sch_attend_today()))::date; v_to date;
BEGIN
  v_to := (v_from + interval '1 month')::date;
  v_all := kedu_is_school_admin() OR kedu_is_admin() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position IN ('vice','principal'));
  RETURN jsonb_build_object('month', to_char(v_from,'YYYY-MM'), 'today', sch_attend_today(), 'all', v_all,
    'can_confirm', v_vice, 'can_mark', v_vice,
    'checks', COALESCE((SELECT jsonb_object_agg(extract(day FROM c.day)::int, jsonb_build_object('name', COALESCE(t.name,''), 'at', c.checked_at, 'vice', EXISTS (SELECT 1 FROM sch_people q WHERE q.teacher_id = c.checked_by AND q.position = 'vice')))
        FROM sch_attend_check c JOIN teachers t ON t.id = c.checked_by WHERE c.school_id = v_sid AND c.day >= v_from AND c.day < v_to), '{}'::jsonb),
    'rows', COALESCE((
    SELECT jsonb_agg(jsonb_build_object('name', COALESCE(t.name,''), 'position', COALESCE(p.position,'teacher'), 'dept', p.dept, 'dept_role', p.dept_role,
             'grade', p.grade, 'grade_head', COALESCE(p.grade_head,false),
             'id', CASE WHEN v_vice THEN t.id END,
             'marks', COALESCE((SELECT jsonb_object_agg(extract(day FROM n.day)::int, n.mark) FROM sch_attend_note n WHERE n.teacher_id = t.id AND n.day >= v_from AND n.day < v_to), '{}'::jsonb),
             'days', COALESCE((SELECT jsonb_object_agg(extract(day FROM a.day)::int, a.first_at) FROM sch_attend a WHERE a.teacher_id = t.id AND a.day >= v_from AND a.day < v_to), '{}'::jsonb))
             ORDER BY CASE COALESCE(p.position,'teacher') WHEN 'principal' THEN 0 WHEN 'vice' THEN 1 ELSE 2 END, p.grade NULLS LAST, t.name)
      FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id
     WHERE t.school_id = v_sid AND t.approval IN ('auto','approved') AND (v_all OR t.id = v_me)), '[]'::jsonb));
END $fn$;

REVOKE ALL ON FUNCTION sch_attend_mark(date,uuid,text), sch_attend_day(date), sch_attend_month(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_attend_mark(date,uuid,text), sch_attend_day(date), sch_attend_month(date) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_attend_%';  → 6
