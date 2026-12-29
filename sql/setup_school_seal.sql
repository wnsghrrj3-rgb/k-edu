-- ============================================================
-- 금성프로젝트(학교 업무) — 결재 서명: 각자 서명(또는 도장) 그림을 한 번 등록하면, 본인이 승인할 때 결재 칸에 찍힌다
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60). 여러 번 실행해도 된다.
--   · 서명 그림은 본인만 등록·교체·삭제한다. 남의 서명을 등록하거나 찍는 함수는 없다.
--   · 찍히는 것은 서버가 한다: 결재 칸이 「승인」이 되는 순간 그 사람의 서명을 문서에 베껴 둔다
--     → 나중에 서명을 바꿔도 지난 문서는 그대로, 반려 뒤 다시 올리면 그 칸은 지워진다.
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;
CREATE TABLE IF NOT EXISTS sch_seals (
  teacher_id uuid PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  img        text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sch_sign_seals (
  doc_id     uuid NOT NULL REFERENCES sch_sign_docs(id) ON DELETE CASCADE,
  step       int  NOT NULL,
  teacher_id uuid NOT NULL,
  at         text NOT NULL,
  img        text NOT NULL,
  PRIMARY KEY (doc_id, step)
);
ALTER TABLE sch_seals      ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_sign_seals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_seals, sch_sign_seals FROM anon, authenticated;

CREATE OR REPLACE FUNCTION sch_seal_get() RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN (SELECT img FROM sch_seals WHERE teacher_id = v_me);
END $fn$;

CREATE OR REPLACE FUNCTION sch_seal_set(p_img text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  IF p_img IS NULL THEN DELETE FROM sch_seals WHERE teacher_id = v_me; RETURN true; END IF;
  IF length(p_img) > 90000 OR p_img !~ '^data:image/png;base64,[A-Za-z0-9+/]+=*$' THEN RETURN false; END IF;
  INSERT INTO sch_seals (teacher_id, img) VALUES (v_me, p_img) ON CONFLICT (teacher_id) DO UPDATE SET img = EXCLUDED.img, updated_at = now();
  RETURN true;
END $fn$;

CREATE OR REPLACE FUNCTION sch_sign_seal_stamp() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  DELETE FROM sch_sign_seals s WHERE s.doc_id = NEW.id
     AND (NEW.line -> s.step ->> 'act' IS DISTINCT FROM 'ok' OR NEW.line -> s.step ->> 'at' IS DISTINCT FROM s.at OR NEW.line -> s.step ->> 'teacher' IS DISTINCT FROM s.teacher_id::text);
  INSERT INTO sch_sign_seals (doc_id, step, teacher_id, at, img)
  SELECT NEW.id, (x.n - 1)::int, s.teacher_id, x.e->>'at', s.img
    FROM jsonb_array_elements(NEW.line) WITH ORDINALITY x(e, n) JOIN sch_seals s ON s.teacher_id::text = x.e->>'teacher'
   WHERE x.e->>'act' = 'ok' AND x.e->>'at' IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.line -> (x.n - 1)::int IS DISTINCT FROM x.e)
  ON CONFLICT (doc_id, step) DO NOTHING;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS sch_sign_seal_stamp ON sch_sign_docs;
CREATE TRIGGER sch_sign_seal_stamp AFTER INSERT OR UPDATE OF line ON sch_sign_docs FOR EACH ROW EXECUTE FUNCTION sch_sign_seal_stamp();

-- 문서에 찍힌 서명 {칸 번호: 그림}. 정기 제출은 결재선에 있는 사람만.
CREATE OR REPLACE FUNCTION sch_sign_seals_get(p_doc uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN COALESCE((SELECT jsonb_object_agg(s.step, s.img) FROM sch_sign_seals s JOIN sch_sign_docs d ON d.id = s.doc_id
    WHERE d.id = p_doc AND d.school_id = kedu_my_school_id()
      AND (d.kind <> 'submit' OR sch_check_all() OR EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) l WHERE l->>'teacher' = v_me::text))), '{}'::jsonb);
END $fn$;
REVOKE ALL ON FUNCTION sch_seal_get(), sch_seal_set(text), sch_sign_seal_stamp(), sch_sign_seals_get(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_seal_get(), sch_seal_set(text), sch_sign_seals_get(uuid) TO authenticated;
-- 검산: SELECT count(*) FROM pg_proc WHERE proname IN ('sch_seal_get','sch_seal_set','sch_sign_seal_stamp','sch_sign_seals_get');  → 4
