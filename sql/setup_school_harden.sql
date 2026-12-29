-- ============================================================
-- 금성프로젝트(학교 업무) — 안쪽 함수 권한 닫기
-- Supabase 는 새로 만든 함수를 로그인한 사람(authenticated)에게도 열어 둔다. 앞의 파일들은 PUBLIC·anon 만 거둬서,
-- 다른 함수 안에서만 쓰려던 함수(배정 다시 적용 · 분장 사람 바꾸기 · 교사 찾기 등)를 로그인한 사람이 바로 부를 수 있었다.
-- 여기서 그 함수들의 실행 권한을 거둔다. 화면이 부르는 창구 함수와 저장소 정책이 쓰는 함수(sch_work_can_read · sch_submit_can_read · sch_work_is_keeper)는 건드리지 않는다.
-- 아직 없는 함수는 건너뛴다. 여러 번 실행해도 된다. 앞의 파일(#59~#76)을 새로 처음 돌린 뒤에는 이것도 다시 돌린다.
-- ============================================================
DO $do$
DECLARE f regprocedure;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = ANY (ARRAY['sch_after_course_json','sch_after_new_code','sch_class_admin','sch_class_apply','sch_class_link','sch_class_year','sch_duty_can','sch_duty_match','sch_duty_put_people','sch_jubeon_slot','sch_kids_can','sch_send_files_json','sch_send_resolve','sch_sign_json','sch_sign_me','sch_work_files_json','sch_work_files_ok','sch_work_json','sch_work_sees']) LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
END $do$;

-- 검산: SELECT count(*) FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = ANY (ARRAY['sch_after_course_json','sch_after_new_code','sch_class_admin','sch_class_apply','sch_class_link','sch_class_year','sch_duty_can','sch_duty_match','sch_duty_put_people','sch_jubeon_slot','sch_kids_can','sch_send_files_json','sch_send_resolve','sch_sign_json','sch_sign_me','sch_work_files_json','sch_work_files_ok','sch_work_json','sch_work_sees']) AND (has_function_privilege('authenticated', p.oid, 'EXECUTE') OR has_function_privilege('anon', p.oid, 'EXECUTE'));  → 0
