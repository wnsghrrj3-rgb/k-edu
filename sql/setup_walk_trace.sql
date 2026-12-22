-- #66 스스로 배움 걸음 층 기록 (2026-12-22) — 학생 × 차시 × 문제마다 「어디까지 도움을 받았나」 한 줄. 재실행 안전.
-- 실행하지 않으면: 아무 일도 없다. 걸음 층은 지금처럼 이 기기(localStorage)에만 남긴다(엔진의 TRACE 가 꺼져 있음).
-- 실행한 뒤에도 엔진의 TRACE 를 켜야 쌓이기 시작한다(kedu/teacher/stage2/stage2-walk.js 의 `const TRACE = false`).
-- 저장은 학부모 동의가 있는 정식 자리만 — 화면(KeduTier.canSave)과 서버(아래 정책) 두 곳에서 막는다.
-- 아이가 쓴 글이나 이름은 담지 않는다. 틀린 답 값도 담지 않는다(횟수와 도움 단 수만).
create table if not exists walk_trace (
  student_id uuid not null references student_profiles(id) on delete cascade,
  lesson     text not null check (length(lesson) <= 60),      -- 예: g1s2_math:u4_l03
  problem    text not null check (length(problem) <= 40),     -- 예: s09 · s12|심화
  tries      int  not null default 0 check (tries between 0 and 999),   -- 낸 답 수
  rungs      int  not null default 0 check (rungs between 0 and 99),    -- 받은 도움 단 수
  solved     boolean not null default false,                  -- 스스로 맞힘
  saw_sol    boolean not null default false,                  -- 풀이를 봄
  stuck      text check (stuck is null or length(stuck) <= 120),        -- 마지막으로 도움받은 단의 이름(예: 10의 짝 찾기)
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson, problem)
);
create index if not exists walk_trace_lesson_idx on walk_trace(lesson);
alter table walk_trace enable row level security;

-- 학생 본인 — 동의한 자리이고 처리정지가 아닐 때만 쓴다. 읽기는 본인 것 언제나.
drop policy if exists p_walk_trace_student_read on walk_trace;
create policy p_walk_trace_student_read on walk_trace for select to authenticated
  using (student_id in (select id from student_profiles where user_id = auth.uid()));
create or replace function walk_trace_ok(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from student_profiles sp join student_seats ss on ss.claimed_by = sp.id
                  where sp.id = p_student and sp.user_id = auth.uid() and sp.is_active and ss.consent);
$fn$;
revoke all on function walk_trace_ok(uuid) from public;
grant execute on function walk_trace_ok(uuid) to authenticated;
drop policy if exists p_walk_trace_student_insert on walk_trace;
create policy p_walk_trace_student_insert on walk_trace for insert to authenticated with check (walk_trace_ok(student_id));
drop policy if exists p_walk_trace_student_update on walk_trace;
create policy p_walk_trace_student_update on walk_trace for update to authenticated using (walk_trace_ok(student_id)) with check (walk_trace_ok(student_id));

-- 담임 읽기 — 자기 반 학생만
drop policy if exists p_walk_trace_teacher_read on walk_trace;
create policy p_walk_trace_teacher_read on walk_trace for select to authenticated
  using (student_id in (select sp.id from student_profiles sp join class_codes cc on cc.id = sp.class_code_id join teachers t on t.id = cc.teacher_id where t.user_id = auth.uid()));

-- 리포트 학생 카드 「막힌 곳」 — 풀이를 봤거나 도움을 두 단 넘게 받은 문제
create or replace view report_walk_stuck with (security_invoker = true) as
  select student_id, lesson, problem, stuck, rungs, saw_sol, solved, updated_at from walk_trace where saw_sol or rungs >= 2;
-- 학급 「도움을 많이 받은 문제」 — 화면에서 위 셋만 보여 준다
create or replace view report_walk_class with (security_invoker = true) as
  select sp.class_code_id, w.lesson, w.problem, count(*) as kids, count(*) filter (where w.rungs > 0 or w.saw_sol) as helped,
         round(avg(w.rungs), 1) as avg_rungs, mode() within group (order by w.stuck) as stuck
    from walk_trace w join student_profiles sp on sp.id = w.student_id group by 1, 2, 3;
grant select on report_walk_stuck, report_walk_class to authenticated;

-- 검산(1 · 4 · 2 가 나오면 됨)
select (select count(*) from pg_tables where tablename = 'walk_trace') as 표,
       (select count(*) from pg_policies where tablename = 'walk_trace') as 정책,
       (select count(*) from pg_views where viewname in ('report_walk_stuck', 'report_walk_class')) as 보기;
