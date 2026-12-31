-- ============================================================
-- 금성프로젝트(학교 업무) — 함수 권한 닫기 (2026-12-29 · 같은 날 넓힘)
-- Supabase 는 새로 만든 함수를 로그인 안 한 사람(anon)과 로그인한 사람(authenticated)에게 열어 둔다.
-- 앞의 파일들은 대개 PUBLIC 만(또는 PUBLIC·anon 만) 거둬서 두 가지 틈이 남았다.
--   ① 방과후 관리 함수 17개(승인 · 명단 · 강좌 저장 등)를 로그인 없이도 부를 수 있었다 — 안에서 교사인지 확인해 막히긴 하지만 문 자체를 닫는다.
--   ② 다른 함수 안에서만 쓰려던 함수(배정 다시 적용 · 분장 사람 바꾸기 · 교사 찾기 · 채점 등)를 로그인한 사람이 바로 부를 수 있었다.
-- 여기서: 로그인 없이 부를 수 있는 것은 학부모 방과후 신청 넷과 아이 · 학부모 문제 풀기 넷뿐으로 하고(날짜만 돌려주는 두 함수는 그대로),
--        안쪽 함수 29개는 로그인한 사람도 못 부르게 한다.
-- 화면이 부르는 창구 함수와 저장소 정책이 쓰는 함수(sch_work_can_read · sch_submit_can_read · sch_work_is_keeper)는 건드리지 않는다.
-- 아직 없는 함수는 건너뛴다. 여러 번 실행해도 된다. **앞 파일(#59~#76)을 새로 처음 돌린 뒤에는 이것도 다시 돌린다.**
-- ============================================================
DO $do$
DECLARE f regprocedure;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname LIKE 'sch\_%'
      AND p.proname <> ALL (ARRAY['sch_after_enter','sch_after_seats','sch_after_apply','sch_after_cancel','sch_quiz_open','sch_quiz_enter','sch_quiz_submit','sch_quiz_parent','sch_after_today','sch_attend_today']) LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
  END LOOP;
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace
      AND p.proname = ANY (ARRAY['sch_after_course_json','sch_after_new_code','sch_class_admin','sch_class_apply','sch_class_link','sch_class_year','sch_duty_can','sch_duty_match','sch_duty_put_people','sch_jubeon_slot','sch_kids_can','sch_send_files_json','sch_send_resolve','sch_sign_json','sch_sign_me','sch_work_files_json','sch_work_files_ok','sch_work_json','sch_work_sees','sch_send_on_sign_done','sch_sign_seal_stamp','sch_quiz_norm','sch_quiz_same','sch_quiz_q_ok','sch_quiz_clean','sch_quiz_mark','sch_quiz_can','sch_quiz_kid','sch_quiz_view']) LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM authenticated', f);
  END LOOP;
END $do$;

-- 검산: SELECT count(*) FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname LIKE 'sch\_%' AND ((p.proname <> ALL (ARRAY['sch_after_enter','sch_after_seats','sch_after_apply','sch_after_cancel','sch_quiz_open','sch_quiz_enter','sch_quiz_submit','sch_quiz_parent','sch_after_today','sch_attend_today']) AND has_function_privilege('anon', p.oid, 'EXECUTE')) OR (p.proname = ANY (ARRAY['sch_after_course_json','sch_after_new_code','sch_class_admin','sch_class_apply','sch_class_link','sch_class_year','sch_duty_can','sch_duty_match','sch_duty_put_people','sch_jubeon_slot','sch_kids_can','sch_send_files_json','sch_send_resolve','sch_sign_json','sch_sign_me','sch_work_files_json','sch_work_files_ok','sch_work_json','sch_work_sees','sch_send_on_sign_done','sch_sign_seal_stamp','sch_quiz_norm','sch_quiz_same','sch_quiz_q_ok','sch_quiz_clean','sch_quiz_mark','sch_quiz_can','sch_quiz_kid','sch_quiz_view']) AND has_function_privilege('authenticated', p.oid, 'EXECUTE')));  → 0
