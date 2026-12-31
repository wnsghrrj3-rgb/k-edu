-- ============================================================
-- 금성프로젝트(학교 업무) — 주번일지(생활지도 계획 및 실천 사항)
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61) · setup_school_send.sql(#62) · setup_school_seal.sql(#69)
-- 새 표는 하나(sch_jubeon_signs: 주번 교사 칸의 서명). 여러 번 실행해도 된다.
--   · 내용: sch_store kind 'jubeon' — key '<학년도>:<학기-주>' 는 그 주 일지(순번표에 적힌 그 주 담당자와 안전생활부장·학교 관리자만 적음),
--           key '<학년도>:plan' 은 순번·생활목표·쉬는 날(안전생활부장과 학교 관리자만 고침)
--   · 결재: 작성 → 안전생활부장 → 교감 → 교장 (양식의 「부장 · 교감 · 교장」 칸)
-- ============================================================
ALTER TABLE sch_store DROP CONSTRAINT IF EXISTS sch_store_kind_check;
ALTER TABLE sch_store ADD CONSTRAINT sch_store_kind_check CHECK (kind IN ('ilji','weekly','mathdr','year','jubeon'));

-- 순번표를 고칠 수 있나: 안전생활부장 또는 학교 관리자
CREATE OR REPLACE FUNCTION sch_jubeon_can() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND ( kedu_is_school_admin() OR kedu_is_admin()
      OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = cw_my_teacher_id() AND p.school_id = kedu_my_school_id() AND p.dept = 'anjeon' AND p.dept_role = 'head') )
$fn$;
REVOKE ALL ON FUNCTION sch_jubeon_can() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_jubeon_can() TO authenticated;

-- 그 주 일지를 적을 수 있나: 순번표에 적힌 전반부·후반부 주번 교사와 주번활동 학급담임, 그리고 안전생활부장·학교 관리자
CREATE OR REPLACE FUNCTION sch_jubeon_slot(p_key text, p_slot text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT NULLIF(btrim(s.body #>> ARRAY['weeks', split_part(p_key,':',2), p_slot]), '') FROM sch_store s
   WHERE s.school_id = kedu_my_school_id() AND s.kind = 'jubeon' AND s.key = split_part(p_key,':',1) || ':plan'
$fn$;
CREATE OR REPLACE FUNCTION sch_jubeon_writer(p_key text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT sch_jubeon_can() OR ( cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND COALESCE(
    (SELECT btrim(t.name) FROM teachers t WHERE t.id = cw_my_teacher_id()) IN (sch_jubeon_slot(p_key,'f'), sch_jubeon_slot(p_key,'b'), sch_jubeon_slot(p_key,'h')), false) )
$fn$;

-- 주번 교사 칸의 (인): 그 자리에 적힌 본인만 찍는다. 서명을 등록하지 않았으면 이름만 확인된다.
CREATE TABLE IF NOT EXISTS sch_jubeon_signs (
  school_id  text NOT NULL,
  key        text NOT NULL,
  slot       text NOT NULL CHECK (slot IN ('f','b','h')),
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  name       text NOT NULL,
  img        text,
  at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (school_id, key, slot)
);
ALTER TABLE sch_jubeon_signs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_jubeon_signs FROM anon, authenticated;
CREATE OR REPLACE FUNCTION sch_jubeon_sign(p_key text, p_slot text, p_on boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_name text;
BEGIN
  SELECT btrim(name) INTO v_name FROM teachers WHERE id = v_me;
  IF p_slot NOT IN ('f','b','h') OR v_name IS DISTINCT FROM sch_jubeon_slot(p_key, p_slot) THEN RETURN false; END IF;
  DELETE FROM sch_jubeon_signs WHERE school_id = v_sid AND key = p_key AND slot = p_slot;
  IF p_on THEN INSERT INTO sch_jubeon_signs (school_id, key, slot, teacher_id, name, img) VALUES (v_sid, p_key, p_slot, v_me, v_name, (SELECT img FROM sch_seals WHERE teacher_id = v_me)); END IF;
  RETURN true;
END $fn$;

-- 한 주(열쇠) 또는 한 해(「2027:」)의 결재와 서명을 한꺼번에: 화면과 「한 해 모두 인쇄」가 쓴다
CREATE OR REPLACE FUNCTION sch_jubeon_book(p_prefix text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN jsonb_build_object('can', sch_jubeon_can(),
    'docs', COALESCE((SELECT jsonb_object_agg(d.key, sch_sign_json(d, true) || jsonb_build_object('seals',
        COALESCE((SELECT jsonb_object_agg(s.step, s.img) FROM sch_sign_seals s WHERE s.doc_id = d.id), '{}'::jsonb)))
        FROM sch_sign_docs d WHERE d.school_id = v_sid AND d.kind = 'jubeon' AND d.status IN ('going','done') AND left(d.key, length(p_prefix)) = p_prefix), '{}'::jsonb),
    'signs', COALESCE((SELECT jsonb_object_agg(g.key, g.j) FROM (SELECT j.key, jsonb_object_agg(j.slot, jsonb_build_object('name', j.name, 'img', j.img)) j
        FROM sch_jubeon_signs j WHERE j.school_id = v_sid AND left(j.key, length(p_prefix)) = p_prefix GROUP BY j.key) g), '{}'::jsonb));
END $fn$;
REVOKE ALL ON FUNCTION sch_jubeon_slot(text,text), sch_jubeon_writer(text), sch_jubeon_sign(text,text,boolean), sch_jubeon_book(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_jubeon_writer(text), sch_jubeon_sign(text,text,boolean), sch_jubeon_book(text) TO authenticated;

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

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_jubeon_%';  → 5
