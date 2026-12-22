-- ============================================================
-- 금성프로젝트(학교 업무) — 구성원 설정 (누가 교감·교장인지, 어느 부서 부장·계원인지, 몇 학년 담임·학년부장인지)
-- 학교 관리자가 정하면 화면이 사람마다 다르게 뜨고, 결재선(sch_sign_roles)도 여기서 함께 맞춰진다.
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql (#60). 여러 번 실행해도 된다.
-- ============================================================

CREATE TABLE IF NOT EXISTS sch_people (
  teacher_id uuid PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  school_id  text NOT NULL,
  position   text NOT NULL DEFAULT 'teacher' CHECK (position IN ('teacher','vice','principal')),
  dept       text,                                   -- 부서 열쇠 (gyomu, after, jinro, yeongu, anjeon, jeongbo, gwahak)
  dept_role  text CHECK (dept_role IN ('head','member')),
  grade      int CHECK (grade BETWEEN 1 AND 6),      -- 맡은 학년 (없으면 비움)
  grade_head boolean NOT NULL DEFAULT false,         -- 그 학년 학년부장
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sch_people_school ON sch_people (school_id);
ALTER TABLE sch_people ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_people FROM anon, authenticated;

-- 우리 학교 구성원과 내 자리. 같은 학교 승인 교사면 누구나 본다(이름과 자리만).
CREATE OR REPLACE FUNCTION sch_people_get() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_list jsonb;
BEGIN
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,''), 'position', COALESCE(p.position,'teacher'),
           'dept', p.dept, 'dept_role', p.dept_role, 'grade', p.grade, 'grade_head', COALESCE(p.grade_head,false)) ORDER BY t.name), '[]'::jsonb)
    INTO v_list
    FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id
   WHERE t.school_id = v_sid AND t.approval IN ('auto','approved');
  RETURN jsonb_build_object('can_set', kedu_is_school_admin() OR kedu_is_admin(), 'teachers', v_list,
    'me', (SELECT x FROM jsonb_array_elements(v_list) x WHERE (x->>'id')::uuid = v_me));
END $fn$;

-- 구성원 자리 정하기 (학교 관리자만). 받은 명단대로 고치고, 결재선을 다시 맞춘다.
CREATE OR REPLACE FUNCTION sch_people_set(p jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_n int;
BEGIN
  IF NOT (kedu_is_school_admin() OR kedu_is_admin()) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO sch_people (teacher_id, school_id, position, dept, dept_role, grade, grade_head, updated_at)
  SELECT (x->>'id')::uuid, v_sid,
         CASE WHEN x->>'position' IN ('vice','principal') THEN x->>'position' ELSE 'teacher' END,
         NULLIF(left(COALESCE(x->>'dept',''), 20), ''),
         CASE WHEN COALESCE(x->>'dept','') = '' THEN NULL WHEN x->>'dept_role' = 'head' THEN 'head' ELSE 'member' END,
         CASE WHEN (x->>'grade') ~ '^[1-6]$' THEN (x->>'grade')::int END,
         COALESCE((x->>'grade_head')::boolean, false) AND (x->>'grade') ~ '^[1-6]$',
         now()
    FROM jsonb_array_elements(p) x
   WHERE EXISTS (SELECT 1 FROM teachers t WHERE t.id = (x->>'id')::uuid AND t.school_id = v_sid)
  ON CONFLICT (teacher_id) DO UPDATE SET position = EXCLUDED.position, dept = EXCLUDED.dept, dept_role = EXCLUDED.dept_role,
         grade = EXCLUDED.grade, grade_head = EXCLUDED.grade_head, updated_at = now()
   WHERE sch_people.school_id = v_sid;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  -- 결재선 다시 맞추기: 학년마다 학년부장 한 명, 교감 한 명, 교장 한 명 (여럿이면 이름 차례로 첫 사람)
  DELETE FROM sch_sign_roles WHERE school_id = v_sid;
  INSERT INTO sch_sign_roles (school_id, role, grade, teacher_id)
  SELECT DISTINCT ON (pp.grade) v_sid, 'head', pp.grade, pp.teacher_id
    FROM sch_people pp JOIN teachers t ON t.id = pp.teacher_id
   WHERE pp.school_id = v_sid AND pp.grade_head AND pp.grade IS NOT NULL AND t.approval IN ('auto','approved')
   ORDER BY pp.grade, t.name;
  INSERT INTO sch_sign_roles (school_id, role, grade, teacher_id)
  SELECT v_sid, y.position, 0, y.teacher_id FROM (
    SELECT DISTINCT ON (pp.position) pp.position, pp.teacher_id
      FROM sch_people pp JOIN teachers t ON t.id = pp.teacher_id
     WHERE pp.school_id = v_sid AND pp.position IN ('vice','principal') AND t.approval IN ('auto','approved')
     ORDER BY pp.position, t.name) y;
  RETURN v_n;
END $fn$;

-- 결재 진행 현황 (교감·교장·학교 관리자만): 진행 중이거나 반려된 문서 전체
CREATE OR REPLACE FUNCTION sch_sign_overview() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF NOT (kedu_is_school_admin() OR kedu_is_admin()
          OR EXISTS (SELECT 1 FROM sch_people p WHERE p.teacher_id = v_me AND p.position IN ('vice','principal'))) THEN
    RETURN NULL;
  END IF;
  RETURN COALESCE((SELECT jsonb_agg(sch_sign_json(d, false) ORDER BY d.updated_at DESC) FROM sch_sign_docs d
                    WHERE d.school_id = v_sid AND d.status IN ('going','returned')), '[]'::jsonb);
END $fn$;

REVOKE ALL ON FUNCTION sch_people_get(), sch_people_set(jsonb), sch_sign_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION sch_people_get(), sch_people_set(jsonb), sch_sign_overview() TO authenticated;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname IN ('sch_people_get','sch_people_set','sch_sign_overview');  → 3
