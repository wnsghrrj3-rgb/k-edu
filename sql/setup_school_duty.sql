-- ============================================================
-- 금성프로젝트(학교 업무) — 업무 분장: 학년도별 업무분장표(부서 · 영역 · 추진 내용 · 담당)
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61)
-- 표는 모두 RLS 켜고 정책 없음 → 아래 함수로만 드나든다. 여러 번 실행해도 된다.
--
-- 누가 무엇을 하나
--   · 보기: 같은 학교 선생님 누구나 (분장표는 학교 안에서 다 같이 보는 문서)
--   · 들이기 · 고치기 · 이름 잇기 · 다음 학년도로 복사: 학교 관리자만
-- 담당은 「분장표에 적힌 이름」으로 먼저 남고, 가입한 선생님과 이어지면 그 선생님 화면에 「내 업무」로 뜬다.
-- 가입하지 않은 사람(실무사 · 행정실 등)은 이름만 남는다.
-- ============================================================

CREATE TABLE IF NOT EXISTS sch_duties (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  year       int  NOT NULL,                 -- 학년도
  dept       text NOT NULL,                 -- 부서 열쇠 (school/depts.js)
  area       text NOT NULL DEFAULT '',      -- 영역
  body       text NOT NULL,                 -- 추진 내용
  sort       int  NOT NULL DEFAULT 0,       -- 분장표에 적힌 차례
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sch_duties_school ON sch_duties (school_id, year, sort);

CREATE TABLE IF NOT EXISTS sch_duty_people (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  duty_id    uuid NOT NULL REFERENCES sch_duties(id) ON DELETE CASCADE,
  name       text NOT NULL,                 -- 분장표에 적힌 이름
  tag        text NOT NULL DEFAULT '',      -- 이름 옆에 적힌 것 (예: 6G 교무)
  teacher_id uuid REFERENCES teachers(id) ON DELETE SET NULL,   -- 가입한 선생님과 이어졌으면
  sort       int  NOT NULL DEFAULT 0,
  UNIQUE (duty_id, name)
);
CREATE INDEX IF NOT EXISTS sch_duty_people_teacher ON sch_duty_people (teacher_id);

ALTER TABLE sch_duties      ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_duty_people ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_duties, sch_duty_people FROM anon, authenticated;

CREATE OR REPLACE FUNCTION sch_duty_can() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND (kedu_is_school_admin() OR kedu_is_admin())
$fn$;

-- 이름이 같은 승인 교사가 우리 학교에 딱 한 명이면 그 사람
CREATE OR REPLACE FUNCTION sch_duty_match(p_school text, p_name text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT CASE WHEN count(*) = 1 THEN (array_agg(t.id))[1] END
    FROM teachers t WHERE t.school_id = p_school AND t.approval IN ('auto','approved') AND btrim(COALESCE(t.name,'')) = btrim(p_name) AND btrim(p_name) <> ''
$fn$;

-- 한 업무의 담당을 통째로 바꿔 넣는다. p_people = [{name, tag, teacher}] · p_links = {이름: 교사 id} (없으면 이름으로 찾음)
CREATE OR REPLACE FUNCTION sch_duty_put_people(p_school text, p_duty uuid, p_people jsonb, p_links jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  DELETE FROM sch_duty_people WHERE duty_id = p_duty;
  INSERT INTO sch_duty_people (duty_id, name, tag, teacher_id, sort)
  SELECT p_duty, x.name, left(COALESCE(x.tag,''),60),
         COALESCE((SELECT t.id FROM teachers t WHERE t.school_id = p_school AND t.approval IN ('auto','approved')
                    AND t.id::text = COALESCE(NULLIF(x.teacher,''), p_links->>x.name)), sch_duty_match(p_school, x.name)),
         x.n
    FROM (SELECT DISTINCT ON (left(btrim(e->>'name'),40)) left(btrim(e->>'name'),40) AS name, e->>'tag' AS tag, e->>'teacher' AS teacher, n::int AS n
            FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p_people) = 'array' THEN p_people ELSE '[]'::jsonb END) WITH ORDINALITY q(e, n)
           WHERE btrim(COALESCE(e->>'name','')) <> ''
           ORDER BY left(btrim(e->>'name'),40), n) x;
END $fn$;

-- ── 보기 ──
-- p_year 를 비우면: 자료가 있는 가장 새 학년도
CREATE OR REPLACE FUNCTION sch_duty_list(p_year int DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_year int; v_can boolean := sch_duty_can();
BEGIN
  v_year := COALESCE(p_year, (SELECT max(year) FROM sch_duties WHERE school_id = v_sid));
  RETURN jsonb_build_object('year', v_year, 'can_set', v_can, 'me', v_me,
    'years', COALESCE((SELECT jsonb_agg(y ORDER BY y DESC) FROM (SELECT DISTINCT year y FROM sch_duties WHERE school_id = v_sid) q), '[]'::jsonb),
    'duties', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'dept', d.dept, 'area', d.area, 'body', d.body,
        'mine', EXISTS (SELECT 1 FROM sch_duty_people p WHERE p.duty_id = d.id AND p.teacher_id = v_me),
        'people', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', p.name, 'tag', p.tag, 'teacher', p.teacher_id) ORDER BY p.sort) FROM sch_duty_people p WHERE p.duty_id = d.id), '[]'::jsonb))
        ORDER BY d.sort, d.id) FROM sch_duties d WHERE d.school_id = v_sid AND d.year = v_year), '[]'::jsonb),
    'teachers', CASE WHEN v_can THEN COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,'')) ORDER BY t.name)
        FROM teachers t WHERE t.school_id = v_sid AND t.approval IN ('auto','approved')), '[]'::jsonb) ELSE '[]'::jsonb END);
END $fn$;

-- 처음 화면용: 가장 새 학년도에서 내가 맡은 업무
CREATE OR REPLACE FUNCTION sch_duty_mine() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_year int;
BEGIN
  SELECT max(year) INTO v_year FROM sch_duties WHERE school_id = v_sid;
  RETURN jsonb_build_object('year', v_year, 'duties', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'dept', d.dept, 'area', d.area, 'body', d.body) ORDER BY d.sort, d.id)
    FROM sch_duties d WHERE d.school_id = v_sid AND d.year = v_year AND EXISTS (SELECT 1 FROM sch_duty_people p WHERE p.duty_id = d.id AND p.teacher_id = v_me)), '[]'::jsonb));
END $fn$;

-- ── 분장표 통째로 들이기 (그 학년도 것을 바꿈) ──
-- p_items = [{dept, area, body, people:[{name, tag}]}] · p_links = {이름: 교사 id}
CREATE OR REPLACE FUNCTION sch_duty_import(p_year int, p_items jsonb, p_links jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); it jsonb; v_id uuid; v_n int := 0; v_i int := 0;
BEGIN
  IF NOT sch_duty_can() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_year IS NULL OR p_year < 2000 OR p_year > 2100 THEN RETURN jsonb_build_object('ok', false, 'reason', 'year'); END IF;
  IF jsonb_typeof(COALESCE(p_items,'null'::jsonb)) <> 'array' OR jsonb_array_length(p_items) = 0 OR jsonb_array_length(p_items) > 500 THEN RETURN jsonb_build_object('ok', false, 'reason', 'items'); END IF;
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_items) e WHERE COALESCE(e->>'dept','') !~ '^[a-z]{2,20}$' OR btrim(COALESCE(e->>'body','')) = '') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'row'); END IF;
  DELETE FROM sch_duties WHERE school_id = v_sid AND year = p_year;
  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_i := v_i + 1;
    INSERT INTO sch_duties (school_id, year, dept, area, body, sort)
    VALUES (v_sid, p_year, it->>'dept', left(btrim(COALESCE(it->>'area','')),120), left(btrim(it->>'body'),4000), v_i) RETURNING id INTO v_id;
    PERFORM sch_duty_put_people(v_sid, v_id, it->'people', COALESCE(p_links,'{}'::jsonb));
    v_n := v_n + 1;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'duties', v_n,
    'names', (SELECT count(DISTINCT p.name) FROM sch_duty_people p JOIN sch_duties d ON d.id = p.duty_id WHERE d.school_id = v_sid AND d.year = p_year),
    'unlinked', COALESCE((SELECT jsonb_agg(DISTINCT p.name) FROM sch_duty_people p JOIN sch_duties d ON d.id = p.duty_id WHERE d.school_id = v_sid AND d.year = p_year AND p.teacher_id IS NULL), '[]'::jsonb));
END $fn$;

-- ── 업무 하나 더하기 · 고치기 ──
-- p = {id(고칠 때), year, dept, area, body, people:[{name, tag, teacher}]}
CREATE OR REPLACE FUNCTION sch_duty_save(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_id uuid; v_year int;
BEGIN
  IF NOT sch_duty_can() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF COALESCE(p->>'dept','') !~ '^[a-z]{2,20}$' OR btrim(COALESCE(p->>'body','')) = '' THEN RETURN jsonb_build_object('ok', false, 'reason', 'row'); END IF;
  IF NULLIF(p->>'id','') IS NOT NULL THEN
    UPDATE sch_duties SET dept = p->>'dept', area = left(btrim(COALESCE(p->>'area','')),120), body = left(btrim(p->>'body'),4000), updated_at = now()
     WHERE id = (p->>'id')::uuid AND school_id = v_sid RETURNING id INTO v_id;
    IF v_id IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'none'); END IF;
  ELSE
    v_year := (p->>'year')::int;
    IF v_year IS NULL OR v_year < 2000 OR v_year > 2100 THEN RETURN jsonb_build_object('ok', false, 'reason', 'year'); END IF;
    INSERT INTO sch_duties (school_id, year, dept, area, body, sort)
    VALUES (v_sid, v_year, p->>'dept', left(btrim(COALESCE(p->>'area','')),120), left(btrim(p->>'body'),4000),
            COALESCE((SELECT max(sort) FROM sch_duties WHERE school_id = v_sid AND year = v_year AND dept = p->>'dept'),
                     (SELECT max(sort) FROM sch_duties WHERE school_id = v_sid AND year = v_year), 0))
    RETURNING id INTO v_id;
  END IF;
  PERFORM sch_duty_put_people(v_sid, v_id, p->'people', '{}'::jsonb);
  RETURN jsonb_build_object('ok', true, 'id', v_id);
END $fn$;

CREATE OR REPLACE FUNCTION sch_duty_delete(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int;
BEGIN
  IF NOT sch_duty_can() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM sch_duties WHERE id = p_id AND school_id = v_sid; GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN jsonb_build_object('ok', v_n = 1);
END $fn$;

-- ── 이름 잇기: 그 학년도에서 이 이름으로 적힌 담당을 모두 한 선생님에게 잇는다 (p_teacher 를 비우면 끊음) ──
CREATE OR REPLACE FUNCTION sch_duty_link(p_year int, p_name text, p_teacher uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int;
BEGIN
  IF NOT sch_duty_can() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_teacher IS NOT NULL AND NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = p_teacher AND t.school_id = v_sid AND t.approval IN ('auto','approved')) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'nobody'); END IF;
  UPDATE sch_duty_people p SET teacher_id = p_teacher FROM sch_duties d
   WHERE d.id = p.duty_id AND d.school_id = v_sid AND d.year = p_year AND p.name = btrim(p_name);
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'rows', v_n);
END $fn$;

-- 아직 안 이어진 이름을 가입한 선생님 이름과 다시 맞춰 본다 (새로 가입한 선생님이 생겼을 때)
CREATE OR REPLACE FUNCTION sch_duty_relink(p_year int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int;
BEGIN
  IF NOT sch_duty_can() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE sch_duty_people p SET teacher_id = sch_duty_match(v_sid, p.name) FROM sch_duties d
   WHERE d.id = p.duty_id AND d.school_id = v_sid AND d.year = p_year AND p.teacher_id IS NULL AND sch_duty_match(v_sid, p.name) IS NOT NULL;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'rows', v_n);
END $fn$;

-- ── 다음 학년도로 복사 (받는 학년도가 비어 있을 때만) ──
CREATE OR REPLACE FUNCTION sch_duty_copy(p_from int, p_to int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); d sch_duties; v_id uuid; v_n int := 0;
BEGIN
  IF NOT sch_duty_can() THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_to IS NULL OR p_to < 2000 OR p_to > 2100 OR p_to = p_from THEN RETURN jsonb_build_object('ok', false, 'reason', 'year'); END IF;
  IF EXISTS (SELECT 1 FROM sch_duties WHERE school_id = v_sid AND year = p_to) THEN RETURN jsonb_build_object('ok', false, 'reason', 'exists'); END IF;
  FOR d IN SELECT * FROM sch_duties WHERE school_id = v_sid AND year = p_from ORDER BY sort, id LOOP
    INSERT INTO sch_duties (school_id, year, dept, area, body, sort) VALUES (v_sid, p_to, d.dept, d.area, d.body, d.sort) RETURNING id INTO v_id;
    INSERT INTO sch_duty_people (duty_id, name, tag, teacher_id, sort) SELECT v_id, p.name, p.tag, p.teacher_id, p.sort FROM sch_duty_people p WHERE p.duty_id = d.id;
    v_n := v_n + 1;
  END LOOP;
  IF v_n = 0 THEN RETURN jsonb_build_object('ok', false, 'reason', 'empty'); END IF;
  RETURN jsonb_build_object('ok', true, 'duties', v_n);
END $fn$;

REVOKE ALL ON FUNCTION sch_duty_can(), sch_duty_match(text, text), sch_duty_put_people(text, uuid, jsonb, jsonb), sch_duty_list(int), sch_duty_mine(),
  sch_duty_import(int, jsonb, jsonb), sch_duty_save(jsonb), sch_duty_delete(uuid), sch_duty_link(int, text, uuid), sch_duty_relink(int), sch_duty_copy(int, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_duty_list(int), sch_duty_mine(), sch_duty_import(int, jsonb, jsonb), sch_duty_save(jsonb), sch_duty_delete(uuid),
  sch_duty_link(int, text, uuid), sch_duty_relink(int), sch_duty_copy(int, int) TO authenticated;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_duty_%';  → 11
