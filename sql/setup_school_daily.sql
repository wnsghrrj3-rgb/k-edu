-- ============================================================
-- 금성프로젝트(학교 업무) — 일일계획: 교감이 그날 계획을 적고, 모든 선생님이 처음 화면에서 본다
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61). 여러 번 실행해도 된다.
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;
CREATE TABLE IF NOT EXISTS sch_daily (
  school_id  text NOT NULL,
  day        date NOT NULL,
  body       text NOT NULL DEFAULT '',
  updated_by uuid REFERENCES teachers(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (school_id, day)
);
ALTER TABLE sch_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_daily FROM anon, authenticated;

-- 그날 일일계획 읽기 (같은 학교 승인 교사 누구나). can_write = 내가 교감인가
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

-- 그날 일일계획 적기 (교감만). 빈 글이면 지운다.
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

REVOKE ALL ON FUNCTION sch_daily_get(date), sch_daily_set(date,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_daily_get(date), sch_daily_set(date,text) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_daily_%';  → 2
