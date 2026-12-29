-- ============================================================
-- 금성프로젝트(학교 업무) — 정기 제출: 매주·매달 내는 것(다지기 계산학습 결과, 수학박사 결과, 나이스 출석부, 국제이해교육 출석부, 상벌점 통계표)
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61) · setup_school_send.sql(#62)
-- 새 표는 없다. 제출 한 건 = 결재 문서 한 건(sch_sign_docs, kind 'submit', key '<무엇>:<어느 주·달>:<낸 교사 id>')이고,
-- 결재선은 기존 그대로 작성 → 학년부장 → 교감 → 교장. 파일은 새 비공개 창고 schoolsubmit 에 둔다. 여러 번 실행해도 된다.
--
-- 파일을 누가 여나 (출석부·통계표에는 학생 이름이 들어 있다)
--   · 올린 본인
--   · 그 제출의 결재선에 있는 사람(학년부장 · 교감 · 교장)
--   · 그 밖에는 아무도 못 연다 — 같은 학년 다른 선생님도, 학교 관리자도.
-- ============================================================
-- 점검 스위치(sch_check_all): 없으면 닫힌 채로 만들어 둔다. 이미 있으면 건드리지 않는다 — 여는 것은 setup_school_check_all.sql, 닫는 것은 그 함수만 SELECT false 로.
DO $do$ BEGIN
  IF to_regprocedure('public.sch_check_all()') IS NULL THEN
    CREATE FUNCTION sch_check_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS 'SELECT false';
    REVOKE ALL ON FUNCTION sch_check_all() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION sch_check_all() TO authenticated;
  END IF;
END $do$;

-- 이 경로의 파일을 내가 읽어도 되나 (창고 정책이 쓴다)
-- 경로는 「<학교 id>/<올린 교사 id>/<파일>」. 문서를 올린 사람의 폴더에 있는 파일만 그 문서의 파일로 친다
-- (남의 파일 경로를 자기 문서에 적어 넣어 결재선에 보여 주는 일을 막는다).
CREATE OR REPLACE FUNCTION sch_submit_can_read(p_path text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT cw_my_teacher_id() IS NOT NULL AND kedu_teacher_approved() AND EXISTS (
    SELECT 1 FROM sch_sign_docs d
     WHERE d.school_id = kedu_my_school_id() AND d.kind = 'submit' AND d.status IN ('going','done','returned')
       AND split_part(p_path, '/', 1) = d.school_id AND split_part(p_path, '/', 2) = d.created_by::text
       AND jsonb_typeof(d.body->'files') = 'array' AND d.body->'files' @> jsonb_build_array(jsonb_build_object('path', p_path))
       AND (sch_check_all() OR EXISTS (SELECT 1 FROM jsonb_array_elements(d.line) s WHERE (s->>'teacher')::uuid = cw_my_teacher_id())))
$fn$;

-- 현황: 고른 주·달에 누가 무엇을 냈나. p_periods = ["2026-12-28", "2026-12"] (주는 그 주 월요일, 달은 연-월)
--   · 교감 · 교장: 학년을 맡은 선생님 모두
--   · 학년부장: 자기 학년 선생님
--   · 그 밖: 자기 것만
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

REVOKE ALL ON FUNCTION sch_submit_can_read(text), sch_submit_board(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_submit_can_read(text), sch_submit_board(jsonb) TO authenticated;

-- 자동 전달(결재가 끝나면 전달) 규칙에서 정기 제출은 뺀다 — 「모든 문서」 규칙이 있어도 출석부·통계표가 다른 사람에게 가지 않게.
-- (setup_school_send.sql 의 같은 함수에 첫 줄 하나를 더한 것)
CREATE OR REPLACE FUNCTION sch_send_on_sign_done() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE r sch_send_rules; v_id uuid; v_page text;
BEGIN
  IF NEW.kind = 'submit' THEN RETURN NEW; END IF;
  IF NEW.status <> 'done' OR (TG_OP = 'UPDATE' AND OLD.status = 'done') THEN RETURN NEW; END IF;
  v_page := CASE NEW.kind WHEN 'weekly' THEN '/school/weekly/' WHEN 'mathdr' THEN '/school/mathdr/' ELSE '/school/sign/' END || '?doc=' || NEW.id::text;
  FOR r IN SELECT * FROM sch_send_rules WHERE school_id = NEW.school_id AND active AND (doc_kind = 'any' OR doc_kind = NEW.kind) LOOP
    IF EXISTS (SELECT 1 FROM sch_send_resolve(NEW.school_id, r.target, NEW.grade) x WHERE x <> NEW.created_by) THEN
      v_id := gen_random_uuid();
      INSERT INTO sch_sends (id, school_id, title, note, sender, target, rule_id, source)
      VALUES (v_id, NEW.school_id, left(NEW.title,120), '결재가 끝나서 자동으로 전달된 문서입니다. (' || r.name || ')', NEW.created_by, r.target, r.id, 'sign:' || NEW.id::text)
      ON CONFLICT DO NOTHING;
      IF FOUND THEN
        INSERT INTO sch_send_files (send_id, kind, name, url) VALUES (v_id, 'link', left(NEW.title,200), v_page);
        INSERT INTO sch_send_to (send_id, teacher_id) SELECT v_id, x FROM sch_send_resolve(NEW.school_id, r.target, NEW.grade) x WHERE x <> NEW.created_by;
      END IF;
    END IF;
  END LOOP;
  RETURN NEW;
END $fn$;

-- ── 파일 창고 schoolsubmit (비공개, 한 파일 20MB) ──
-- 올리기·지우기: 승인된 교사가 「자기 학교 id/자기 교사 id/…」 아래에만.  읽기: 자기 폴더의 파일, 그리고 결재선에 있는 제출의 파일.
DO $do$
BEGIN
  IF to_regclass('storage.objects') IS NOT NULL AND to_regclass('storage.buckets') IS NOT NULL THEN
    EXECUTE $p$INSERT INTO storage.buckets (id, name, public, file_size_limit) VALUES ('schoolsubmit', 'schoolsubmit', false, 20971520)
               ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = EXCLUDED.file_size_limit$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolsubmit_read" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolsubmit_read" ON storage.objects FOR SELECT TO authenticated
      USING (bucket_id = 'schoolsubmit' AND ( ((storage.foldername(name))[1] = kedu_my_school_id() AND (storage.foldername(name))[2] = cw_my_teacher_id()::text)
                                               OR sch_submit_can_read(name) ))$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolsubmit_insert" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolsubmit_insert" ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'schoolsubmit' AND kedu_teacher_approved()
                  AND (storage.foldername(name))[1] = kedu_my_school_id()
                  AND (storage.foldername(name))[2] = cw_my_teacher_id()::text)$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolsubmit_delete" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolsubmit_delete" ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'schoolsubmit' AND (storage.foldername(name))[1] = kedu_my_school_id() AND (storage.foldername(name))[2] = cw_my_teacher_id()::text)$p$;
  END IF;
END $do$;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_submit_%';  → 2
--       SELECT count(*) FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE 'schoolsubmit_%';  → 3
