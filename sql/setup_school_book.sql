-- ============================================================
-- 금성프로젝트(학교 업무) — 기록부: 수학박사 기록부 · 다지기 계산학습 기록부
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_submit.sql(#67). 여러 번 실행해도 된다.
--   · 반 명단과 점수(sch_books)는 적은 본인만 읽고 쓴다. 학교 관리자도 못 연다.
--   · 결재로 올리면 그 주가 든 기록부 한 장이 제출 문서(sch_sign_docs kind 'submit')에 담기고,
--     그 문서의 내용은 결재선에 있는 사람(올린 사람 · 학년부장 · 교감 · 교장)만 연다.
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;
CREATE TABLE IF NOT EXISTS sch_books (
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  year       int  NOT NULL,
  kind       text NOT NULL CHECK (kind IN ('roster','mathdr','dajigi')),
  body       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (teacher_id, year, kind)
);
ALTER TABLE sch_books ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_books FROM anon, authenticated;

CREATE OR REPLACE FUNCTION sch_book_get(p_year int) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN COALESCE((SELECT jsonb_object_agg(kind, body) FROM sch_books WHERE teacher_id = v_me AND year = p_year), '{}'::jsonb);
END $fn$;

CREATE OR REPLACE FUNCTION sch_book_set(p_year int, p_kind text, p_body jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  IF p_year NOT BETWEEN 2000 AND 2100 OR p_kind NOT IN ('roster','mathdr','dajigi') OR jsonb_typeof(p_body) IS DISTINCT FROM 'object' OR length(p_body::text) > 600000 THEN RETURN false; END IF;
  INSERT INTO sch_books (teacher_id, year, kind, body) VALUES (v_me, p_year, p_kind, p_body)
  ON CONFLICT (teacher_id, year, kind) DO UPDATE SET body = EXCLUDED.body, updated_at = now();
  RETURN true;
END $fn$;
REVOKE ALL ON FUNCTION sch_book_get(int), sch_book_set(int, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_book_get(int), sch_book_set(int, text, jsonb) TO authenticated;

-- 정기 제출 문서의 내용은 결재선에 있는 사람만 (아이 이름과 점수가 들어 있다)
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

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_book_%';  → 2
