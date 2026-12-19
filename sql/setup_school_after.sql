-- =============================================================
-- 금성프로젝트 · 방과후 신청 (2026-12-19) — 학교 업무 통합의 첫 덩어리
--   학부모: 신청 코드로 들어와 강좌를 고른다(선착순 · 마감이면 대기). 앱·가입 없음(anon).
--   담당자(학기 방과후 부장 / 방학 담당): 승인 · 반려 · 대기에게 자리 주기 · 취소 처리 · 환불 불가 시작일.
--   담임: 우리 반 누가 무슨 수업을 듣는지 한 표로.
--
--   ★ 선착순의 핵심 = sch_after_apply() 한 함수. 강좌 행을 잠그고(FOR UPDATE) 「자리 확인 + 차지」를 한 번에 한다
--     → 수백 명이 같은 순간에 눌러도 정원을 넘지 않고, 순서는 서버가 받은 차례(seq)다.
--   ★ 표는 전부 RLS 로 닫고(정책 없음) 창구는 RPC 뿐 — 주소·열쇠를 알아도 표를 직접 읽지 못한다.
--   ★ 학교마다 따로 돈다(school_id). 금성초 이름은 어디에도 박혀 있지 않다.
--
-- 의존: setup_schools.sql(schools, teachers.school_id) · setup_school_tasks.sql(kedu_my_school_id, kedu_is_school_admin)
--       setup_teacher_approval.sql(kedu_teacher_approved, kedu_is_admin) · setup_classwork.sql(cw_my_teacher_id)
-- 멱등 — 재실행 안전. 달러 인용 $fn$.
-- =============================================================

-- ── 표 ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sch_after_programs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id   text NOT NULL REFERENCES schools(id),
  year        int  NOT NULL,                       -- 학년도
  name        text NOT NULL,                       -- 「2027 1학기 방과후」
  kind        text NOT NULL DEFAULT 'term' CHECK (kind IN ('term','vacation')),
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','open','closed')),
  open_at     timestamptz,                         -- 신청 여는 시각
  close_at    timestamptz,                         -- 신청 닫는 시각(없으면 안 닫음)
  grade_open  jsonb NOT NULL DEFAULT '{}'::jsonb,  -- 학년별 여는 시각 {"1":"2027-02-22T09:00:00+09:00"} — 몰림을 나눈다
  refund_from date,                                -- 이날부터는 취소해도 환불 없음(없으면 언제나 환불 대상)
  managers    uuid[] NOT NULL DEFAULT '{}',        -- 담당 교사(teachers.id)
  is_test     boolean NOT NULL DEFAULT false,      -- 부하 시험용
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sch_after_programs_school ON sch_after_programs (school_id, year);

CREATE TABLE IF NOT EXISTS sch_after_courses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id  uuid NOT NULL REFERENCES sch_after_programs(id) ON DELETE CASCADE,
  slot_key    text NOT NULL,                       -- 같은 시간대 묶음 — 한 묶음에 「자리 하나 + 대기 하나」
  slot_name   text NOT NULL,                       -- 「월수금 1부」
  time_label  text NOT NULL DEFAULT '',            -- 「14:30–15:10」
  days        int[] NOT NULL DEFAULT '{}',         -- 0=월 … 5=토 (시간표 그림용)
  row_no      int  NOT NULL DEFAULT 0,             -- 시간표 줄(이른 순)
  grp         text NOT NULL DEFAULT '',            -- 군(영어·예술·체육·문화·영재…)
  name        text NOT NULL,
  grades      int[] NOT NULL,
  capacity    int  NOT NULL DEFAULT 0,
  taken       int  NOT NULL DEFAULT 0,             -- 자리를 쥔 신청 수(승인 기다림 + 확정 + 취소 신청)
  waiting     int  NOT NULL DEFAULT 0,
  select_only boolean NOT NULL DEFAULT false,      -- 학교가 따로 뽑는 강좌(신청 불가)
  sort        int  NOT NULL DEFAULT 0,
  UNIQUE (program_id, slot_key, name)
);
CREATE INDEX IF NOT EXISTS idx_sch_after_courses_program ON sch_after_courses (program_id, sort);

CREATE TABLE IF NOT EXISTS sch_after_students (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id   text NOT NULL REFERENCES schools(id),
  year        int  NOT NULL,
  grade       int  NOT NULL,
  klass       text NOT NULL,                       -- 반 이름(한글 반 이름 그대로)
  num         int  NOT NULL,
  name        text NOT NULL,
  code        text NOT NULL UNIQUE,                -- 신청 코드(안내문에 찍어 보낸다)
  is_test     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, year, grade, klass, num)
);

CREATE TABLE IF NOT EXISTS sch_after_apps (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seq         bigint GENERATED ALWAYS AS IDENTITY, -- 받은 차례
  program_id  uuid NOT NULL REFERENCES sch_after_programs(id) ON DELETE CASCADE,
  course_id   uuid NOT NULL REFERENCES sch_after_courses(id) ON DELETE CASCADE,
  student_id  uuid NOT NULL REFERENCES sch_after_students(id) ON DELETE CASCADE,
  slot_key    text NOT NULL,
  status      text NOT NULL CHECK (status IN ('pending','ok','wait','rejected','cancel_req','cancelled')),
  refund      boolean,                             -- 취소 신청 때 환불 대상이었는지
  created_at  timestamptz NOT NULL DEFAULT clock_timestamp(),
  decided_by  uuid,
  decided_at  timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_sch_after_apps_live ON sch_after_apps (course_id, student_id)
  WHERE status IN ('pending','ok','wait','cancel_req');
CREATE INDEX IF NOT EXISTS idx_sch_after_apps_program ON sch_after_apps (program_id, seq);
CREATE INDEX IF NOT EXISTS idx_sch_after_apps_student ON sch_after_apps (student_id);

-- 표는 닫는다 — 정책을 하나도 두지 않으면 anon·authenticated 는 직접 읽고 쓰지 못한다. 창구는 아래 RPC 뿐.
ALTER TABLE sch_after_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_after_courses  ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_after_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_after_apps     ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_after_programs, sch_after_courses, sch_after_students, sch_after_apps FROM anon, authenticated;

-- ── 도우미 ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION sch_after_today() RETURNS date LANGUAGE sql STABLE AS $fn$
  SELECT (now() AT TIME ZONE 'Asia/Seoul')::date
$fn$;

-- 신청 코드 6자 — 헷갈리는 글자(I·O·0·1) 없이
CREATE OR REPLACE FUNCTION sch_after_new_code() RETURNS text LANGUAGE plpgsql VOLATILE SET search_path = public AS $fn$
DECLARE a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea; c text; i int;
BEGIN
  LOOP
    b := uuid_send(gen_random_uuid()); c := '';
    FOR i IN 0..5 LOOP c := c || substr(a, 1 + (get_byte(b, i) % 32), 1); END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM sch_after_students WHERE code = c);
  END LOOP;
  RETURN c;
END $fn$;

-- 같은 학교의 승인된 교사인가
CREATE OR REPLACE FUNCTION sch_after_is_staff(p_school text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT p_school IS NOT NULL AND kedu_teacher_approved() AND kedu_my_school_id() = p_school
$fn$;

-- 그 프로그램을 맡은 사람인가 (담당 교사 · 만든 사람 · 학교 관리자 · 케이에듀 관리자)
CREATE OR REPLACE FUNCTION sch_after_can_manage(p_program uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT EXISTS (
    SELECT 1 FROM sch_after_programs p
     WHERE p.id = p_program AND sch_after_is_staff(p.school_id)
       AND (kedu_is_admin() OR kedu_is_school_admin() OR cw_my_teacher_id() = ANY (p.managers) OR p.created_by = cw_my_teacher_id()))
$fn$;

-- 우리 학교에서 프로그램을 새로 만들 수 있는 사람인가 (학교 관리자 · 케이에듀 관리자 · 이미 어느 프로그램의 담당)
CREATE OR REPLACE FUNCTION sch_after_can_setup() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT kedu_teacher_approved() AND kedu_my_school_id() IS NOT NULL
     AND (kedu_is_admin() OR kedu_is_school_admin()
          OR EXISTS (SELECT 1 FROM sch_after_programs p WHERE p.school_id = kedu_my_school_id() AND cw_my_teacher_id() = ANY (p.managers)))
$fn$;

CREATE OR REPLACE FUNCTION sch_after_course_json(c sch_after_courses) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', c.id, 'slot', c.slot_key, 'slot_name', c.slot_name, 'time', c.time_label, 'days', to_jsonb(c.days),
    'row', c.row_no, 'grp', c.grp, 'name', c.name, 'grades', to_jsonb(c.grades), 'cap', c.capacity,
    'left', greatest(c.capacity - c.taken, 0), 'waiting', c.waiting, 'select_only', c.select_only, 'sort', c.sort)
$fn$;

-- ══ 학부모 창구 (anon) ═══════════════════════════════════════
-- 코드로 들어오기 — 아이 정보 + 열린 프로그램 + 그 학년 강좌 + 내 신청
CREATE OR REPLACE FUNCTION sch_after_enter(p_code text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE s sch_after_students; r jsonb;
BEGIN
  SELECT * INTO s FROM sch_after_students WHERE code = upper(btrim(coalesce(p_code,'')));
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'code'); END IF;
  SELECT jsonb_build_object('ok', true, 'now', now(),
    'student', jsonb_build_object('grade', s.grade, 'klass', s.klass, 'num', s.num, 'name', s.name),
    'programs', coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'kind', p.kind, 'status', p.status,
          'open_at', coalesce((p.grade_open ->> s.grade::text)::timestamptz, p.open_at), 'close_at', p.close_at, 'refund_from', p.refund_from,
          'courses', coalesce((SELECT jsonb_agg(sch_after_course_json(c) ORDER BY c.sort, c.name) FROM sch_after_courses c
                                WHERE c.program_id = p.id AND s.grade = ANY (c.grades)), '[]'::jsonb)) ORDER BY p.created_at)
        FROM sch_after_programs p
       WHERE p.school_id = s.school_id AND p.year = s.year AND p.is_test = s.is_test AND p.status IN ('open','closed')), '[]'::jsonb),
    'apps', coalesce((SELECT jsonb_agg(jsonb_build_object('id', a.id, 'program', a.program_id, 'course', a.course_id, 'slot', a.slot_key,
          'status', a.status, 'refund', a.refund,
          'q', CASE WHEN a.status = 'wait' THEN (SELECT count(*) FROM sch_after_apps w WHERE w.course_id = a.course_id AND w.status = 'wait' AND w.seq <= a.seq) END)
          ORDER BY a.seq)
        FROM sch_after_apps a WHERE a.student_id = s.id AND a.status <> 'cancelled'), '[]'::jsonb)) INTO r;
  RETURN r;
END $fn$;

-- 남은 자리만 가볍게 (화면이 가끔 다시 읽는다)
CREATE OR REPLACE FUNCTION sch_after_seats(p_program uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT coalesce(jsonb_agg(jsonb_build_array(c.id, greatest(c.capacity - c.taken, 0), c.waiting)), '[]'::jsonb)
    FROM sch_after_courses c JOIN sch_after_programs p ON p.id = c.program_id
   WHERE c.program_id = p_program AND p.status IN ('open','closed')
$fn$;

-- ★ 신청 — 자리 확인과 차지를 한 번에. 자리가 있으면 'pending'(승인 기다림), 없으면 'wait'(대기).
CREATE OR REPLACE FUNCTION sch_after_apply(p_code text, p_course uuid) RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE s sch_after_students; c sch_after_courses; p sch_after_programs; a sch_after_apps; v_open timestamptz; v_status text; v_q int;
BEGIN
  -- 잠그는 차례는 언제나 「학생 → 강좌」 (같은 아이의 연타를 줄 세우고, 교착을 피한다)
  SELECT * INTO s FROM sch_after_students WHERE code = upper(btrim(coalesce(p_code,''))) FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'code'); END IF;
  SELECT * INTO c FROM sch_after_courses WHERE id = p_course FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'course'); END IF;
  SELECT * INTO p FROM sch_after_programs WHERE id = c.program_id;
  IF p.school_id <> s.school_id OR p.year <> s.year OR p.is_test <> s.is_test THEN RETURN jsonb_build_object('ok', false, 'reason', 'course'); END IF;
  v_open := coalesce((p.grade_open ->> s.grade::text)::timestamptz, p.open_at);
  IF p.status <> 'open' OR v_open IS NULL OR now() < v_open THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_open', 'open_at', v_open); END IF;
  IF p.close_at IS NOT NULL AND now() >= p.close_at THEN RETURN jsonb_build_object('ok', false, 'reason', 'closed'); END IF;
  IF c.select_only OR NOT (s.grade = ANY (c.grades)) THEN RETURN jsonb_build_object('ok', false, 'reason', 'grade'); END IF;

  SELECT * INTO a FROM sch_after_apps WHERE course_id = c.id AND student_id = s.id AND status IN ('pending','ok','wait','cancel_req');
  IF FOUND THEN RETURN jsonb_build_object('ok', true, 'again', true, 'id', a.id, 'status', a.status); END IF;

  IF c.taken < c.capacity THEN
    IF EXISTS (SELECT 1 FROM sch_after_apps x WHERE x.student_id = s.id AND x.program_id = p.id AND x.slot_key = c.slot_key AND x.status IN ('pending','ok','cancel_req')) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'slot_seat');     -- 그 시간대에 이미 자리를 쥐고 있다
    END IF;
    v_status := 'pending';
    UPDATE sch_after_courses SET taken = taken + 1 WHERE id = c.id;
  ELSE
    IF EXISTS (SELECT 1 FROM sch_after_apps x WHERE x.student_id = s.id AND x.program_id = p.id AND x.slot_key = c.slot_key AND x.status = 'wait') THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'slot_wait');     -- 그 시간대에 이미 대기가 하나 있다
    END IF;
    v_status := 'wait';
    UPDATE sch_after_courses SET waiting = waiting + 1 WHERE id = c.id;
  END IF;
  INSERT INTO sch_after_apps (program_id, course_id, student_id, slot_key, status) VALUES (p.id, c.id, s.id, c.slot_key, v_status) RETURNING * INTO a;
  IF v_status = 'wait' THEN SELECT count(*) INTO v_q FROM sch_after_apps w WHERE w.course_id = c.id AND w.status = 'wait' AND w.seq <= a.seq; END IF;
  RETURN jsonb_build_object('ok', true, 'id', a.id, 'status', v_status, 'seq', a.seq, 'q', v_q);
END $fn$;

-- 취소 — 승인 전·대기는 바로 빠지고, 확정된 것은 「취소 신청」이 되어 담당자가 처리한다(환불 여부는 그 순간의 날짜로 적힌다)
CREATE OR REPLACE FUNCTION sch_after_cancel(p_code text, p_app uuid) RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE s sch_after_students; a sch_after_apps; c sch_after_courses; p sch_after_programs; v_refund boolean;
BEGIN
  SELECT * INTO s FROM sch_after_students WHERE code = upper(btrim(coalesce(p_code,''))) FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'code'); END IF;
  SELECT * INTO a FROM sch_after_apps WHERE id = p_app AND student_id = s.id;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'app'); END IF;
  SELECT * INTO c FROM sch_after_courses WHERE id = a.course_id FOR UPDATE;
  SELECT * INTO a FROM sch_after_apps WHERE id = p_app FOR UPDATE;          -- 강좌를 잠근 뒤 다시 읽는다
  SELECT * INTO p FROM sch_after_programs WHERE id = a.program_id;
  IF a.status = 'pending' THEN
    UPDATE sch_after_apps SET status = 'cancelled', decided_at = now() WHERE id = a.id;
    UPDATE sch_after_courses SET taken = greatest(taken - 1, 0) WHERE id = c.id;
    RETURN jsonb_build_object('ok', true, 'status', 'cancelled');
  ELSIF a.status = 'wait' THEN
    UPDATE sch_after_apps SET status = 'cancelled', decided_at = now() WHERE id = a.id;
    UPDATE sch_after_courses SET waiting = greatest(waiting - 1, 0) WHERE id = c.id;
    RETURN jsonb_build_object('ok', true, 'status', 'cancelled');
  ELSIF a.status = 'ok' THEN
    v_refund := p.refund_from IS NULL OR sch_after_today() < p.refund_from;
    UPDATE sch_after_apps SET status = 'cancel_req', refund = v_refund WHERE id = a.id;
    RETURN jsonb_build_object('ok', true, 'status', 'cancel_req', 'refund', v_refund);
  END IF;
  RETURN jsonb_build_object('ok', false, 'reason', 'state', 'status', a.status);
END $fn$;

-- ══ 교사 창구 (authenticated) ════════════════════════════════
CREATE OR REPLACE FUNCTION sch_after_programs_list() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT jsonb_build_object('can_setup', sch_after_can_setup(), 'school', kedu_my_school_id(), 'me', cw_my_teacher_id(),
    'programs', coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'year', p.year, 'name', p.name, 'kind', p.kind, 'status', p.status,
        'open_at', p.open_at, 'close_at', p.close_at, 'grade_open', p.grade_open, 'refund_from', p.refund_from, 'is_test', p.is_test,
        'managers', to_jsonb(p.managers), 'can_manage', sch_after_can_manage(p.id)) ORDER BY p.year DESC, p.created_at DESC)
      FROM sch_after_programs p WHERE sch_after_is_staff(p.school_id)), '[]'::jsonb))
$fn$;

-- 프로그램 만들기·고치기 — {id?, year, name, kind, status, open_at, close_at, grade_open, refund_from, managers}
CREATE OR REPLACE FUNCTION sch_after_save_program(p jsonb) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_id uuid := nullif(p ->> 'id', '')::uuid; v_mgr uuid[];
BEGIN
  IF p ? 'managers' THEN SELECT coalesce(array_agg(x::uuid), '{}') INTO v_mgr FROM jsonb_array_elements_text(p -> 'managers') x; END IF;
  IF v_id IS NULL THEN
    IF NOT sch_after_can_setup() THEN RAISE EXCEPTION 'not allowed'; END IF;
    INSERT INTO sch_after_programs (school_id, year, name, kind, status, open_at, close_at, grade_open, refund_from, managers, created_by)
    VALUES (kedu_my_school_id(), (p ->> 'year')::int, p ->> 'name', coalesce(p ->> 'kind', 'term'), coalesce(p ->> 'status', 'draft'),
            nullif(p ->> 'open_at', '')::timestamptz, nullif(p ->> 'close_at', '')::timestamptz, coalesce(p -> 'grade_open', '{}'::jsonb),
            nullif(p ->> 'refund_from', '')::date, coalesce(v_mgr, ARRAY[cw_my_teacher_id()]), cw_my_teacher_id())
    RETURNING id INTO v_id;
  ELSE
    IF NOT sch_after_can_manage(v_id) THEN RAISE EXCEPTION 'not allowed'; END IF;
    UPDATE sch_after_programs SET
      year = coalesce((p ->> 'year')::int, year), name = coalesce(p ->> 'name', name), kind = coalesce(p ->> 'kind', kind),
      status = coalesce(p ->> 'status', status),
      open_at = CASE WHEN p ? 'open_at' THEN nullif(p ->> 'open_at', '')::timestamptz ELSE open_at END,
      close_at = CASE WHEN p ? 'close_at' THEN nullif(p ->> 'close_at', '')::timestamptz ELSE close_at END,
      grade_open = CASE WHEN p ? 'grade_open' THEN p -> 'grade_open' ELSE grade_open END,
      refund_from = CASE WHEN p ? 'refund_from' THEN nullif(p ->> 'refund_from', '')::date ELSE refund_from END,
      managers = coalesce(v_mgr, managers)
    WHERE id = v_id;
  END IF;
  RETURN v_id;
END $fn$;

-- 강좌 한꺼번에 넣기 — [{slot, slot_name, time, days, row, grp, name, grades, cap, select_only, sort}] · (시간대, 이름)이 같으면 고친다.
-- 목록에서 빠진 강좌는 신청이 하나도 없을 때만 지운다.
CREATE OR REPLACE FUNCTION sch_after_save_courses(p_program uuid, p_courses jsonb) RETURNS int
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE r jsonb; n int := 0; keep uuid[] := '{}'; v_id uuid;
BEGIN
  IF NOT sch_after_can_manage(p_program) THEN RAISE EXCEPTION 'not allowed'; END IF;
  FOR r IN SELECT * FROM jsonb_array_elements(coalesce(p_courses, '[]'::jsonb)) LOOP
    INSERT INTO sch_after_courses (program_id, slot_key, slot_name, time_label, days, row_no, grp, name, grades, capacity, select_only, sort)
    VALUES (p_program, r ->> 'slot', coalesce(r ->> 'slot_name', r ->> 'slot'), coalesce(r ->> 'time', ''),
            coalesce((SELECT array_agg(x::int) FROM jsonb_array_elements_text(r -> 'days') x), '{}'), coalesce((r ->> 'row')::int, 0),
            coalesce(r ->> 'grp', ''), r ->> 'name', (SELECT array_agg(x::int) FROM jsonb_array_elements_text(r -> 'grades') x),
            coalesce((r ->> 'cap')::int, 0), coalesce((r ->> 'select_only')::boolean, false), coalesce((r ->> 'sort')::int, n))
    ON CONFLICT (program_id, slot_key, name) DO UPDATE SET slot_name = EXCLUDED.slot_name, time_label = EXCLUDED.time_label, days = EXCLUDED.days,
      row_no = EXCLUDED.row_no, grp = EXCLUDED.grp, grades = EXCLUDED.grades, capacity = EXCLUDED.capacity, select_only = EXCLUDED.select_only, sort = EXCLUDED.sort
    RETURNING id INTO v_id;
    keep := keep || v_id; n := n + 1;
  END LOOP;
  DELETE FROM sch_after_courses c WHERE c.program_id = p_program AND NOT (c.id = ANY (keep))
     AND NOT EXISTS (SELECT 1 FROM sch_after_apps a WHERE a.course_id = c.id);
  RETURN n;
END $fn$;

-- 강좌 하나의 정원만 고치기
CREATE OR REPLACE FUNCTION sch_after_set_capacity(p_course uuid, p_cap int) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF NOT sch_after_can_manage((SELECT program_id FROM sch_after_courses WHERE id = p_course)) THEN RAISE EXCEPTION 'not allowed'; END IF;
  UPDATE sch_after_courses SET capacity = greatest(p_cap, 0) WHERE id = p_course;
END $fn$;

-- 명단 넣기 — [{grade, klass, num, name}] · (학년, 반, 번호)가 같으면 이름만 고치고 코드는 그대로 둔다.
CREATE OR REPLACE FUNCTION sch_after_import_students(p_year int, p_rows jsonb) RETURNS int
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE r jsonb; n int := 0; v_school text := kedu_my_school_id();
BEGIN
  IF NOT sch_after_can_setup() THEN RAISE EXCEPTION 'not allowed'; END IF;
  FOR r IN SELECT * FROM jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) LOOP
    INSERT INTO sch_after_students (school_id, year, grade, klass, num, name, code)
    VALUES (v_school, p_year, (r ->> 'grade')::int, btrim(r ->> 'klass'), (r ->> 'num')::int, btrim(r ->> 'name'), sch_after_new_code())
    ON CONFLICT (school_id, year, grade, klass, num) DO UPDATE SET name = EXCLUDED.name;
    n := n + 1;
  END LOOP;
  RETURN n;
END $fn$;

-- 반 명단과 신청 코드 (안내문 인쇄용) — 같은 학교의 승인된 교사
CREATE OR REPLACE FUNCTION sch_after_codes(p_year int, p_grade int, p_klass text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT coalesce(jsonb_agg(jsonb_build_object('num', s.num, 'name', s.name, 'code', s.code) ORDER BY s.num), '[]'::jsonb)
    FROM sch_after_students s
   WHERE sch_after_is_staff(s.school_id) AND s.year = p_year AND s.grade = p_grade AND s.klass = p_klass AND NOT s.is_test
$fn$;

-- 명단에 있는 반 목록
CREATE OR REPLACE FUNCTION sch_after_classes(p_year int) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT coalesce(jsonb_agg(jsonb_build_object('grade', g.grade, 'klass', g.klass, 'n', g.n) ORDER BY g.grade, g.klass), '[]'::jsonb)
    FROM (SELECT s.grade, s.klass, count(*) AS n FROM sch_after_students s
           WHERE sch_after_is_staff(s.school_id) AND s.year = p_year AND NOT s.is_test GROUP BY 1, 2) g
$fn$;

-- 담당자 화면 — 프로그램 한 벌(강좌 + 받은 차례대로 신청)
CREATE OR REPLACE FUNCTION sch_after_admin(p_program uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE r jsonb;
BEGIN
  IF NOT sch_after_can_manage(p_program) THEN RAISE EXCEPTION 'not allowed'; END IF;
  SELECT jsonb_build_object('today', sch_after_today(),
    'courses', coalesce((SELECT jsonb_agg(sch_after_course_json(c) ORDER BY c.sort, c.name) FROM sch_after_courses c WHERE c.program_id = p_program), '[]'::jsonb),
    'apps', coalesce((SELECT jsonb_agg(jsonb_build_object('id', a.id, 'seq', a.seq, 'course', a.course_id, 'status', a.status, 'refund', a.refund, 'at', a.created_at,
          'grade', s.grade, 'klass', s.klass, 'num', s.num, 'name', s.name) ORDER BY a.seq)
        FROM sch_after_apps a JOIN sch_after_students s ON s.id = a.student_id WHERE a.program_id = p_program), '[]'::jsonb)) INTO r;
  RETURN r;
END $fn$;

-- 담당자의 처리 — approve(승인) · reject(반려) · give(대기에게 자리 주기) · cancel_done(취소 처리) · revert(되돌리기)
-- give 는 자리가 있을 때만. 그 아이가 같은 시간대에 다른 자리를 쥐고 있으면 p_swap=true 여야 하고, 그러면 그 자리는 빠진다.
CREATE OR REPLACE FUNCTION sch_after_decide(p_app uuid, p_action text, p_swap boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE a sch_after_apps; c sch_after_courses; o sch_after_apps; v_me uuid := cw_my_teacher_id();
BEGIN
  SELECT * INTO a FROM sch_after_apps WHERE id = p_app;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'app'); END IF;
  IF NOT sch_after_can_manage(a.program_id) THEN RAISE EXCEPTION 'not allowed'; END IF;
  SELECT * INTO c FROM sch_after_courses WHERE id = a.course_id FOR UPDATE;
  SELECT * INTO a FROM sch_after_apps WHERE id = p_app FOR UPDATE;

  IF p_action = 'approve' AND a.status = 'pending' THEN
    UPDATE sch_after_apps SET status = 'ok', decided_by = v_me, decided_at = now() WHERE id = a.id;
  ELSIF p_action = 'reject' AND a.status = 'pending' THEN
    UPDATE sch_after_apps SET status = 'rejected', decided_by = v_me, decided_at = now() WHERE id = a.id;
    UPDATE sch_after_courses SET taken = greatest(taken - 1, 0) WHERE id = c.id;
  ELSIF p_action = 'give' AND a.status = 'wait' THEN
    IF c.taken >= c.capacity THEN RETURN jsonb_build_object('ok', false, 'reason', 'full'); END IF;
    SELECT * INTO o FROM sch_after_apps x WHERE x.student_id = a.student_id AND x.program_id = a.program_id AND x.slot_key = a.slot_key
       AND x.status IN ('pending','ok','cancel_req') LIMIT 1;
    IF FOUND THEN
      IF NOT p_swap THEN RETURN jsonb_build_object('ok', false, 'reason', 'has_other', 'other_course', o.course_id); END IF;
      UPDATE sch_after_apps SET status = 'cancelled', decided_by = v_me, decided_at = now() WHERE id = o.id;
      UPDATE sch_after_courses SET taken = greatest(taken - 1, 0) WHERE id = o.course_id;
    END IF;
    UPDATE sch_after_apps SET status = 'pending', decided_by = v_me, decided_at = now() WHERE id = a.id;
    UPDATE sch_after_courses SET taken = taken + 1, waiting = greatest(waiting - 1, 0) WHERE id = c.id;
  ELSIF p_action = 'cancel_done' AND a.status = 'cancel_req' THEN
    UPDATE sch_after_apps SET status = 'cancelled', decided_by = v_me, decided_at = now() WHERE id = a.id;
    UPDATE sch_after_courses SET taken = greatest(taken - 1, 0) WHERE id = c.id;
  ELSIF p_action = 'revert' AND a.status = 'ok' THEN
    UPDATE sch_after_apps SET status = 'pending', decided_by = v_me, decided_at = now() WHERE id = a.id;
  ELSIF p_action = 'revert' AND a.status = 'cancel_req' THEN
    UPDATE sch_after_apps SET status = 'ok', refund = NULL, decided_by = v_me, decided_at = now() WHERE id = a.id;
  ELSIF p_action = 'revert' AND a.status = 'rejected' THEN
    IF c.taken >= c.capacity THEN RETURN jsonb_build_object('ok', false, 'reason', 'full'); END IF;
    UPDATE sch_after_apps SET status = 'pending', decided_by = v_me, decided_at = now() WHERE id = a.id;
    UPDATE sch_after_courses SET taken = taken + 1 WHERE id = c.id;
  ELSE
    RETURN jsonb_build_object('ok', false, 'reason', 'state', 'status', a.status);
  END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- 기다리는 신청 모두 승인
CREATE OR REPLACE FUNCTION sch_after_approve_all(p_program uuid) RETURNS int
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE n int;
BEGIN
  IF NOT sch_after_can_manage(p_program) THEN RAISE EXCEPTION 'not allowed'; END IF;
  UPDATE sch_after_apps SET status = 'ok', decided_by = cw_my_teacher_id(), decided_at = now() WHERE program_id = p_program AND status = 'pending';
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $fn$;

-- 반별 현황 — 같은 학교의 승인된 교사 누구나(담임이 본다)
CREATE OR REPLACE FUNCTION sch_after_roster(p_program uuid, p_grade int, p_klass text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE p sch_after_programs; r jsonb;
BEGIN
  SELECT * INTO p FROM sch_after_programs WHERE id = p_program;
  IF NOT FOUND OR NOT sch_after_is_staff(p.school_id) THEN RAISE EXCEPTION 'not allowed'; END IF;
  SELECT jsonb_build_object(
    'courses', coalesce((SELECT jsonb_agg(sch_after_course_json(c) ORDER BY c.sort, c.name) FROM sch_after_courses c WHERE c.program_id = p.id AND p_grade = ANY (c.grades)), '[]'::jsonb),
    'students', coalesce((SELECT jsonb_agg(jsonb_build_object('num', s.num, 'name', s.name,
        'apps', coalesce((SELECT jsonb_agg(jsonb_build_object('course', a.course_id, 'status', a.status, 'refund', a.refund) ORDER BY a.seq)
                           FROM sch_after_apps a WHERE a.student_id = s.id AND a.program_id = p.id AND a.status NOT IN ('cancelled','rejected')), '[]'::jsonb)) ORDER BY s.num)
      FROM sch_after_students s WHERE s.school_id = p.school_id AND s.year = p.year AND s.grade = p_grade AND s.klass = p_klass AND s.is_test = p.is_test), '[]'::jsonb)) INTO r;
  RETURN r;
END $fn$;

-- ══ 부하 시험 ════════════════════════════════════════════════
-- 가짜 프로그램 하나 + 강좌 하나(정원 p_cap) + 가짜 학생 p_n 명을 만들고 코드를 돌려준다. 진짜 명단과는 섞이지 않는다(is_test).
CREATE OR REPLACE FUNCTION sch_after_test_setup(p_n int, p_cap int) RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_school text := kedu_my_school_id(); v_p uuid; v_c uuid; v_codes text[] := '{}'; v_code text; i int;
BEGIN
  IF NOT sch_after_can_setup() THEN RAISE EXCEPTION 'not allowed'; END IF;
  IF p_n < 1 OR p_n > 2000 THEN RAISE EXCEPTION 'p_n 1..2000'; END IF;
  DELETE FROM sch_after_programs WHERE school_id = v_school AND is_test;
  DELETE FROM sch_after_students WHERE school_id = v_school AND is_test;
  INSERT INTO sch_after_programs (school_id, year, name, status, open_at, is_test, managers, created_by)
  VALUES (v_school, 9999, '부하 시험', 'open', now(), true, ARRAY[cw_my_teacher_id()], cw_my_teacher_id()) RETURNING id INTO v_p;
  INSERT INTO sch_after_courses (program_id, slot_key, slot_name, name, grades, capacity) VALUES (v_p, 'test', '시험', '시험 강좌', ARRAY[1], p_cap) RETURNING id INTO v_c;
  FOR i IN 1..p_n LOOP
    v_code := sch_after_new_code();
    INSERT INTO sch_after_students (school_id, year, grade, klass, num, name, code, is_test) VALUES (v_school, 9999, 1, '시험', i, '시험 ' || i, v_code, true);
    v_codes := v_codes || v_code;
  END LOOP;
  RETURN jsonb_build_object('program', v_p, 'course', v_c, 'codes', to_jsonb(v_codes));
END $fn$;

-- 시험 결과 — 정원을 넘겼는지, 받은 차례가 지켜졌는지(자리를 쥔 신청의 차례가 모두 대기보다 앞인지)
CREATE OR REPLACE FUNCTION sch_after_test_result(p_program uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE r jsonb;
BEGIN
  IF NOT sch_after_can_manage(p_program) THEN RAISE EXCEPTION 'not allowed'; END IF;
  SELECT jsonb_build_object('capacity', c.capacity, 'taken', c.taken, 'waiting', c.waiting,
      'seated', (SELECT count(*) FROM sch_after_apps a WHERE a.course_id = c.id AND a.status = 'pending'),
      'waited', (SELECT count(*) FROM sch_after_apps a WHERE a.course_id = c.id AND a.status = 'wait'),
      'over', (SELECT count(*) FROM sch_after_apps a WHERE a.course_id = c.id AND a.status = 'pending') > c.capacity,
      'order_ok', coalesce((SELECT max(a.seq) FROM sch_after_apps a WHERE a.course_id = c.id AND a.status = 'pending'), 0)
                < coalesce((SELECT min(a.seq) FROM sch_after_apps a WHERE a.course_id = c.id AND a.status = 'wait'), 9223372036854775807))
    INTO r FROM sch_after_courses c WHERE c.program_id = p_program LIMIT 1;
  RETURN r;
END $fn$;

CREATE OR REPLACE FUNCTION sch_after_test_cleanup() RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF NOT sch_after_can_setup() THEN RAISE EXCEPTION 'not allowed'; END IF;
  DELETE FROM sch_after_programs WHERE school_id = kedu_my_school_id() AND is_test;
  DELETE FROM sch_after_students WHERE school_id = kedu_my_school_id() AND is_test;
END $fn$;

-- ── 권한 ──────────────────────────────────────────────────────
REVOKE ALL ON FUNCTION sch_after_enter(text), sch_after_seats(uuid), sch_after_apply(text, uuid), sch_after_cancel(text, uuid) FROM public;
GRANT EXECUTE ON FUNCTION sch_after_enter(text), sch_after_seats(uuid), sch_after_apply(text, uuid), sch_after_cancel(text, uuid) TO anon, authenticated;
REVOKE ALL ON FUNCTION sch_after_programs_list(), sch_after_save_program(jsonb), sch_after_save_courses(uuid, jsonb), sch_after_set_capacity(uuid, int),
  sch_after_import_students(int, jsonb), sch_after_codes(int, int, text), sch_after_classes(int), sch_after_admin(uuid),
  sch_after_decide(uuid, text, boolean), sch_after_approve_all(uuid), sch_after_roster(uuid, int, text),
  sch_after_test_setup(int, int), sch_after_test_result(uuid), sch_after_test_cleanup() FROM public;
GRANT EXECUTE ON FUNCTION sch_after_programs_list(), sch_after_save_program(jsonb), sch_after_save_courses(uuid, jsonb), sch_after_set_capacity(uuid, int),
  sch_after_import_students(int, jsonb), sch_after_codes(int, int, text), sch_after_classes(int), sch_after_admin(uuid),
  sch_after_decide(uuid, text, boolean), sch_after_approve_all(uuid), sch_after_roster(uuid, int, text),
  sch_after_test_setup(int, int), sch_after_test_result(uuid), sch_after_test_cleanup() TO authenticated;
REVOKE ALL ON FUNCTION sch_after_new_code(), sch_after_is_staff(text), sch_after_can_manage(uuid), sch_after_can_setup(), sch_after_course_json(sch_after_courses) FROM public;
GRANT EXECUTE ON FUNCTION sch_after_is_staff(text), sch_after_can_manage(uuid), sch_after_can_setup() TO authenticated;

-- 검산:
--   SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_after_%';      → 24
--   SELECT sch_after_enter('없는코드');                                  → {"ok": false, "reason": "code"}
