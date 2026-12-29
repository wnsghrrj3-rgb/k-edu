-- ============================================================
-- 금성프로젝트(학교 업무) — 주간 학습 계획(학습계획표) 결재선과 고치는 사람
-- 먼저 실행돼 있어야 하는 것: #60 · #61 · #62 · #69 · #68. 새 표 없음. 여러 번 실행해도 된다.
--   · 그 학년 학년부장이 네 반 것을 모두 만들고 올린다. 고치기·올리기는 학년부장과 학교 관리자만, 다른 선생님은 보기만.
--   · 결재: 작성(학년부장) → 연구부장 → 교감 → 교장. 다른 문서의 결재선은 그대로.
-- ============================================================
-- 열쇠 '<학년도>:<학기-주>:g<학년>[:<반>]' 의 학년을 맡은 학년부장인가
CREATE OR REPLACE FUNCTION sch_weekly_writer(p_key text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND ( kedu_is_school_admin() OR kedu_is_admin()
      OR EXISTS (SELECT 1 FROM sch_sign_roles r WHERE r.school_id = kedu_my_school_id() AND r.role = 'head' AND r.teacher_id = cw_my_teacher_id()
                  AND r.grade::text = substring(p_key FROM '^[^:]+:[^:]+:g([1-6])(:|$)')) )
$fn$;
REVOKE ALL ON FUNCTION sch_weekly_writer(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_weekly_writer(text) TO authenticated;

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

-- 검산: SELECT count(*) FROM pg_proc WHERE proname = 'sch_weekly_writer' OR (proname IN ('sch_store_set','sch_sign_submit') AND prosrc LIKE '%sch_weekly_writer%');  → 3
