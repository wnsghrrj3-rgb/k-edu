-- ============================================================
-- 금성프로젝트(학교 업무) — 점검: 만든 사람(준호, kedu_is_admin)이 모든 화면을 보고 눌러 본다
-- 먼저: #60~#71. 출근명부 월별(#73)·출장 연가 병가(#74) 내용이 들어 있어 그 둘은 안 돌려도 된다. 여러 번 실행해도 된다.
--   · 교감만 하던 것(출근명부 표시·확인, 일일계획)을 점검하는 사람도 한다. 이름은 누른 사람 그대로 남는다.
--   · 정기 제출 문서와 결재 문서를 모두 본다. 남의 차례를 대신 승인하지는 않는다. 개인끼리 주고받은 파일은 열지 않는다.
--   · 점검이 끝나 닫을 때: 아래 sch_check_all 의 SELECT kedu_is_admin() 을 SELECT false 로 바꿔 그 함수만 다시 돌린다.
--   · 앞의 파일(#60·#63·#64·#67·#69·#70·#73·#74)의 같은 함수도 이 파일과 같은 내용이다(2026-12-29 맞춤). 그래서 앞 파일을 다시 돌려도 점검이 닫히거나 열리지 않는다 — 열고 닫는 것은 sch_check_all 하나뿐이다.
--   · 이 파일을 다시 돌리면 sch_check_all 이 다시 열린다(SELECT kedu_is_admin()). 닫은 뒤에는 이 파일을 다시 돌리지 않는다.
-- ============================================================
CREATE OR REPLACE FUNCTION sch_check_all() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$ SELECT kedu_is_admin() $fn$;
REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;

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

CREATE OR REPLACE FUNCTION sch_daily_get(p_day date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_day date := COALESCE(p_day, (now() AT TIME ZONE 'Asia/Seoul')::date);
BEGIN
  RETURN jsonb_build_object('day', v_day,
    'can_write', (sch_check_all() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice')),
    'body', (SELECT d.body FROM sch_daily d WHERE d.school_id = v_sid AND d.day = v_day),
    'by',   (SELECT COALESCE(t.name,'') FROM sch_daily d JOIN teachers t ON t.id = d.updated_by WHERE d.school_id = v_sid AND d.day = v_day),
    'at',   (SELECT d.updated_at FROM sch_daily d WHERE d.school_id = v_sid AND d.day = v_day));
END $fn$;

CREATE OR REPLACE FUNCTION sch_daily_set(p_day date, p_body text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT (sch_check_all() OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position = 'vice')) THEN RETURN jsonb_build_object('ok', false, 'reason', 'vice_only'); END IF;
  IF p_day IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'day'); END IF;
  IF btrim(COALESCE(p_body,'')) = '' THEN
    DELETE FROM sch_daily WHERE school_id = v_sid AND day = p_day;
  ELSE
    INSERT INTO sch_daily (school_id, day, body, updated_by) VALUES (v_sid, p_day, left(p_body, 6000), v_me)
    ON CONFLICT (school_id, day) DO UPDATE SET body = EXCLUDED.body, updated_by = v_me, updated_at = now();
  END IF;
  RETURN jsonb_build_object('ok', true);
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

CREATE OR REPLACE FUNCTION sch_sign_seals_get(p_doc uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN COALESCE((SELECT jsonb_object_agg(s.step, s.img) FROM sch_sign_seals s JOIN sch_sign_docs d ON d.id = s.doc_id
    WHERE d.id = p_doc AND d.school_id = kedu_my_school_id()
      AND (d.kind <> 'submit' OR sch_check_all() OR EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) l WHERE l->>'teacher' = v_me::text))), '{}'::jsonb);
END $fn$;

CREATE OR REPLACE FUNCTION sch_submit_can_read(p_path text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND EXISTS (
    SELECT 1 FROM sch_sign_docs d
     WHERE d.school_id = kedu_my_school_id() AND d.kind = 'submit' AND d.status IN ('going','done','returned')
       AND split_part(p_path, '/', 1) = d.school_id AND split_part(p_path, '/', 2) = d.created_by::text
       AND jsonb_typeof(d.body->'files') = 'array' AND d.body->'files' @> jsonb_build_array(jsonb_build_object('path', p_path))
       AND (sch_check_all() OR EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) s WHERE (s->>'teacher')::uuid = cw_my_teacher_id())))
$fn$;

CREATE OR REPLACE FUNCTION sch_submit_board(p_periods jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_pos text; v_grade int; v_head boolean; v_scope text;
BEGIN
  SELECT p.position, p.grade, p.grade_head INTO v_pos, v_grade, v_head FROM sch_people p WHERE p.teacher_id = v_me;
  v_scope := CASE WHEN sch_check_all() OR v_pos IN ('vice','principal') THEN 'all' WHEN COALESCE(v_head,false) AND v_grade IS NOT NULL THEN 'grade' ELSE 'me' END;
  RETURN jsonb_build_object('me', v_me, 'school_id', v_sid, 'grade', v_grade, 'scope', v_scope,
    'name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = v_me),
    'teachers', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,''), 'grade', p.grade) ORDER BY p.grade, t.name)
        FROM teachers t JOIN sch_people p ON p.teacher_id = t.id
       WHERE t.school_id = v_sid AND t.approval IN ('auto','approved') AND p.grade IS NOT NULL
         AND (v_scope = 'all' OR (v_scope = 'grade' AND p.grade = v_grade) OR t.id = v_me)), '[]'::jsonb),
    'docs', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'item', split_part(d.key, ':', 1), 'period', split_part(d.key, ':', 2),
          'author', d.created_by, 'author_name', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = d.created_by), 'grade', d.grade,
          'status', d.status, 'label', d.line -> d.step ->> 'label',
          'my_turn', d.status = 'going' AND (d.line -> d.step ->> 'teacher')::uuid = v_me, 'updated_at', d.updated_at) ORDER BY d.updated_at)
        FROM sch_sign_docs d
       WHERE d.school_id = v_sid AND d.kind = 'submit' AND d.status <> 'withdrawn'
         AND jsonb_typeof(p_periods) = 'array' AND p_periods ? split_part(d.key, ':', 2)
         AND ( d.created_by = v_me OR v_scope = 'all' OR (v_scope = 'grade' AND d.grade = v_grade)
            OR EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) s WHERE (s->>'teacher')::uuid = v_me) )), '[]'::jsonb));
END $fn$;

REVOKE ALL ON FUNCTION sch_attend_mark(date,uuid,text), sch_attend_confirm(date,boolean), sch_attend_day(date), sch_attend_month(date), sch_daily_get(date), sch_daily_set(date,text), sch_sign_list(), sch_sign_get(text,text), sch_sign_by_id(uuid), sch_sign_seals_get(uuid), sch_submit_can_read(text), sch_submit_board(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_attend_mark(date,uuid,text), sch_attend_confirm(date,boolean), sch_attend_day(date), sch_attend_month(date), sch_daily_get(date), sch_daily_set(date,text), sch_sign_list(), sch_sign_get(text,text), sch_sign_by_id(uuid), sch_sign_seals_get(uuid), sch_submit_can_read(text), sch_submit_board(jsonb) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_%' AND (prosrc LIKE '%sch_check_all%' OR proname = 'sch_check_all');  → 13
