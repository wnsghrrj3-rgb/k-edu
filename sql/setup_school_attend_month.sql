-- 금성프로젝트(학교 업무) — 출근명부 월별 보기. 먼저: setup_school_attend.sql(#63). 새 표 없음. 여러 번 실행해도 된다.
-- 한 달 출근명부(출석부 모양). 보는 범위는 하루 명부와 같다: 전체는 교감·교장·학교 관리자, 그 밖은 자기 줄만.
CREATE OR REPLACE FUNCTION sch_attend_month(p_month date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_all boolean;
        v_from date := date_trunc('month', COALESCE(p_month, sch_attend_today()))::date; v_to date;
BEGIN
  v_to := (v_from + interval '1 month')::date;
  v_all := kedu_is_school_admin() OR kedu_is_admin() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position IN ('vice','principal'));
  RETURN jsonb_build_object('month', to_char(v_from,'YYYY-MM'), 'today', sch_attend_today(), 'all', v_all,
    'can_confirm', EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice'),
    'checks', COALESCE((SELECT jsonb_object_agg(extract(day FROM c.day)::int, jsonb_build_object('name', COALESCE(t.name,''), 'at', c.checked_at))
        FROM sch_attend_check c JOIN teachers t ON t.id = c.checked_by WHERE c.school_id = v_sid AND c.day >= v_from AND c.day < v_to), '{}'::jsonb),
    'rows', COALESCE((
    SELECT jsonb_agg(jsonb_build_object('name', COALESCE(t.name,''), 'position', COALESCE(p.position,'teacher'), 'dept', p.dept, 'dept_role', p.dept_role,
             'grade', p.grade, 'grade_head', COALESCE(p.grade_head,false),
             'days', COALESCE((SELECT jsonb_object_agg(extract(day FROM a.day)::int, a.first_at) FROM sch_attend a WHERE a.teacher_id = t.id AND a.day >= v_from AND a.day < v_to), '{}'::jsonb))
             ORDER BY CASE COALESCE(p.position,'teacher') WHEN 'principal' THEN 0 WHEN 'vice' THEN 1 ELSE 2 END, p.grade NULLS LAST, t.name)
      FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id
     WHERE t.school_id = v_sid AND t.approval IN ('auto','approved') AND (v_all OR t.id = v_me)), '[]'::jsonb));
END $fn$;
REVOKE ALL ON FUNCTION sch_attend_month(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_attend_month(date) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_attend_%';  → 5
