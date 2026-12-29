-- ============================================================
-- 금성프로젝트(학교 업무) — 아이들에게 보내기 · 자동 채점 · 학부모 전달 (수학박사부터)
-- 먼저: #60(결재) · #71(학년·반 배정과 아이 명단). 여러 번 실행해도 된다.
--   교사: 우리 반 아이들에게 문제지를 보내고(여섯 자리 번호), 결과를 보고, 학부모 주소를 받는다. 그 반 담임과 학교 관리자만.
--   아이(로그인 없음): 여섯 자리 번호 → 내 번호와 이름 → 풀기 → 바로 채점. 이름이 명단과 맞아야 들어온다. 명단은 밖으로 내보내지 않는다.
--   학부모(로그인 없음): 아이마다 따로인 긴 주소로 그 아이 결과만 본다. 열어 보면 「학부모 확인」이 남는다.
--   안에서만 쓰는 함수(채점·명단 맞춰 보기)는 로그인한 사람도 바로 부르지 못하게 authenticated 권한까지 거둔 뒤, 창구 함수만 다시 연다.
--   답과 풀이(key)는 아이가 내기 전에는 내려가지 않는다. 한 번 낸 것은 다시 낼 수 없다(교사가 「다시 풀게 하기」를 눌러야 한다).
-- ============================================================
CREATE TABLE IF NOT EXISTS sch_quiz (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  year       int  NOT NULL,
  grade      int  NOT NULL,
  klass      text NOT NULL,
  kind       text NOT NULL DEFAULT 'mathdr',
  ref        text NOT NULL,                 -- 어느 문제지인가 (같은 것을 다시 보내면 새로 만들지 않고 그 자리에)
  code       text NOT NULL UNIQUE,          -- 아이가 넣는 여섯 자리 번호
  title      text NOT NULL,
  no         int,
  day        date NOT NULL,                 -- 공부한 날 (기록부의 날짜 칸)
  body       jsonb NOT NULL,                -- 아이에게 가는 문제 [{t,k,o,n}] — 답 없음
  key        jsonb NOT NULL,                -- 답과 풀이 [{a,x,m,mq,c}]
  open       boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES teachers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, year, grade, klass, ref)
);
CREATE INDEX IF NOT EXISTS sch_quiz_class_i ON sch_quiz (school_id, year, grade, klass, day);
CREATE TABLE IF NOT EXISTS sch_quiz_results (
  quiz_id      uuid NOT NULL REFERENCES sch_quiz(id) ON DELETE CASCADE,
  num          int  NOT NULL,
  name         text NOT NULL,
  answers      jsonb NOT NULL,
  marks        jsonb NOT NULL,
  score        int  NOT NULL,
  total        int  NOT NULL,
  secs         int,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  seen_at      timestamptz,                 -- 학부모가 열어 본 때
  PRIMARY KEY (quiz_id, num)
);
CREATE TABLE IF NOT EXISTS sch_quiz_links (
  school_id  text NOT NULL,
  year       int  NOT NULL,
  grade      int  NOT NULL,
  klass      text NOT NULL,
  num        int  NOT NULL,
  token      text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (school_id, year, grade, klass, num)
);
CREATE TABLE IF NOT EXISTS sch_quiz_fails (   -- 이름이 틀린 횟수. 한 번호에 십 분 동안 열 번 틀리면 그 번호만 잠깐 막는다(아무 이름이나 넣어 보는 것을 늦춘다)
  quiz_id uuid NOT NULL REFERENCES sch_quiz(id) ON DELETE CASCADE,
  num     int  NOT NULL DEFAULT 0,
  at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE sch_quiz_fails ADD COLUMN IF NOT EXISTS num int NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS sch_quiz_fails_i ON sch_quiz_fails (quiz_id, num, at);
ALTER TABLE sch_quiz         ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_quiz_links   ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_quiz_fails   ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_quiz, sch_quiz_results, sch_quiz_links, sch_quiz_fails FROM anon, authenticated;

-- ── 채점 ──
-- 띄어쓰기·쉼표·끝의 마침표는 답에 치지 않는다. 소수점은 남긴다.
CREATE OR REPLACE FUNCTION sch_quiz_norm(t text) RETURNS text
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT lower(regexp_replace(regexp_replace(translate(COALESCE(t,''), '０１２３４５６７８９，．', '0123456789,.'), '[\s,⟨⟩]', '', 'g'), '[.!?。]+$', ''))
$fn$;
-- 같은 답인가. 「8」과 「8개」처럼 한쪽이 숫자뿐이고 다른 쪽이 같은 숫자에 단위만 붙은 것도 같은 답으로 친다.
CREATE OR REPLACE FUNCTION sch_quiz_same(p_key text, p_ans text) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE AS $fn$
DECLARE k text := sch_quiz_norm(p_key); a text := sch_quiz_norm(p_ans);
BEGIN
  IF a = '' OR k = '' THEN RETURN false; END IF;
  IF k = a THEN RETURN true; END IF;
  IF k ~ '^[0-9.]+$' AND a ~ '^[0-9.]+[^0-9.]+$' AND regexp_replace(a, '[^0-9.]+$', '') = k THEN RETURN true; END IF;
  IF a ~ '^[0-9.]+$' AND k ~ '^[0-9.]+[^0-9.]+$' AND regexp_replace(k, '[^0-9.]+$', '') = a THEN RETURN true; END IF;
  RETURN false;
END $fn$;
-- 문제 하나가 보낼 수 있는 모양인가
CREATE OR REPLACE FUNCTION sch_quiz_q_ok(x jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE AS $fn$
BEGIN
  IF jsonb_typeof(x) IS DISTINCT FROM 'object' OR btrim(COALESCE(x->>'t','')) = '' OR length(x->>'t') > 3000 THEN RETURN false; END IF;
  IF x->>'k' = 'sa' THEN
    RETURN jsonb_typeof(x->'a') = 'array' AND jsonb_array_length(x->'a') BETWEEN 1 AND 8
       AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(x->'a') v WHERE jsonb_typeof(v) <> 'string' OR btrim(v #>> '{}') = '');
  ELSIF x->>'k' IN ('mc','bk','ox') THEN
    IF jsonb_typeof(x->'o') IS DISTINCT FROM 'array' OR jsonb_array_length(x->'o') NOT BETWEEN 2 AND 6 THEN RETURN false; END IF;
    IF jsonb_typeof(x->'a') IS DISTINCT FROM 'number' OR (x->>'a') !~ '^[0-5]$' THEN RETURN false; END IF;
    RETURN (x->>'a')::int < jsonb_array_length(x->'o');
  END IF;
  RETURN false;
END $fn$;
-- 아이가 낸 답을 문제 모양에 맞게 고른다: 고르기는 0~(보기 수-1) 숫자, 쓰기는 60자까지의 글, 나머지는 null
CREATE OR REPLACE FUNCTION sch_quiz_clean(p_body jsonb, p_ans jsonb) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE AS $fn$
DECLARE v jsonb := '[]'::jsonb; b jsonb; a jsonb; i int := 0;
BEGIN
  FOR b IN SELECT * FROM jsonb_array_elements(p_body) LOOP
    a := CASE WHEN jsonb_typeof(p_ans) = 'array' THEN p_ans -> i END;
    IF b->>'k' = 'sa' THEN
      v := v || CASE WHEN jsonb_typeof(a) = 'string' AND btrim(a #>> '{}') <> '' THEN jsonb_build_array(left(btrim(a #>> '{}'), 60)) ELSE '[null]'::jsonb END;
    ELSE
      v := v || CASE WHEN jsonb_typeof(a) = 'number' AND (a #>> '{}') ~ '^[0-5]$' AND (a #>> '{}')::int < jsonb_array_length(b->'o') THEN jsonb_build_array(a) ELSE '[null]'::jsonb END;
    END IF;
    i := i + 1;
  END LOOP;
  RETURN v;
END $fn$;
-- 문항마다 맞았나 [true,false,…] (p_ans 는 sch_quiz_clean 을 거친 것)
CREATE OR REPLACE FUNCTION sch_quiz_mark(p_key jsonb, p_ans jsonb) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE AS $fn$
DECLARE v jsonb := '[]'::jsonb; k jsonb; a jsonb; i int := 0; ok boolean;
BEGIN
  FOR k IN SELECT * FROM jsonb_array_elements(p_key) LOOP
    a := p_ans -> i;
    IF a IS NULL OR jsonb_typeof(a) = 'null' THEN ok := false;
    ELSIF jsonb_typeof(k->'a') = 'array' THEN ok := EXISTS (SELECT 1 FROM jsonb_array_elements_text(k->'a') x WHERE sch_quiz_same(x, a #>> '{}'));
    ELSE ok := (a #>> '{}') = (k->>'a');
    END IF;
    v := v || to_jsonb(ok);
    i := i + 1;
  END LOOP;
  RETURN v;
END $fn$;

-- ── 권한 · 찾기 ──
-- 이 반에 보내고 결과를 볼 수 있나: 그 반 담임 또는 학교 관리자
CREATE OR REPLACE FUNCTION sch_quiz_can(p_year int, p_grade int, p_klass text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT COALESCE(p_klass,'') !~ '^([*+]|$)' AND sch_kids_can(p_year, p_grade, p_klass)
$fn$;
-- 번호와 이름이 명단과 맞으면 명단의 이름, 아니면 NULL
CREATE OR REPLACE FUNCTION sch_quiz_kid(q sch_quiz, p_num int, p_name text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT k.name FROM sch_class_kids k
   WHERE k.school_id = q.school_id AND k.year = q.year AND k.grade = q.grade AND k.klass = q.klass AND k.num = p_num AND NOT k.out
     AND regexp_replace(k.name, '\s', '', 'g') = regexp_replace(COALESCE(p_name,''), '\s', '', 'g')
$fn$;
-- 한 아이의 채점 결과. p_adult = 교사·학부모에게 가는 것(무엇을 헷갈렸는지까지)
CREATE OR REPLACE FUNCTION sch_quiz_view(q sch_quiz, r sch_quiz_results, p_adult boolean) RETURNS jsonb
LANGUAGE plpgsql STABLE AS $fn$
DECLARE v jsonb := '[]'::jsonb; b jsonb; k jsonb; a jsonb; m jsonb; ok boolean; i int := 0; it jsonb;
BEGIN
  FOR b IN SELECT * FROM jsonb_array_elements(q.body) LOOP
    k := q.key -> i; a := r.answers -> i; ok := COALESCE((r.marks ->> i)::boolean, false); m := NULL;
    IF NOT ok THEN
      IF jsonb_typeof(k->'m') = 'array' AND jsonb_typeof(a) = 'number' THEN m := NULLIF(k->'m'->((a #>> '{}')::int), 'null'::jsonb); END IF;
      IF m IS NULL THEN m := NULLIF(k->'mq', 'null'::jsonb); END IF;
    END IF;
    it := jsonb_build_object('t', b->'t', 'k', b->'k', 'o', b->'o', 'ans', a, 'ok', ok,
            'a', CASE WHEN jsonb_typeof(k->'a') = 'array' THEN k->'a'->0 ELSE k->'a' END, 'x', COALESCE(k->'x', '[]'::jsonb), 'tip', m->'p');
    IF p_adult THEN it := it || jsonb_build_object('why', m->'t', 'c', k->'c'); END IF;
    v := v || jsonb_build_array(it);
    i := i + 1;
  END LOOP;
  RETURN jsonb_build_object('id', q.id, 'title', q.title, 'no', q.no, 'day', q.day, 'name', r.name, 'score', r.score, 'total', r.total, 'secs', r.secs, 'at', r.submitted_at, 'items', v);
END $fn$;

-- ══ 교사 창구 ═══════════════════════════════════════════════
-- 내가 보낼 수 있는 반
CREATE OR REPLACE FUNCTION sch_quiz_class() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year(); v_all boolean := sch_class_admin();
BEGIN
  RETURN jsonb_build_object('year', v_y, 'all', v_all,
    'classes', COALESCE((SELECT jsonb_agg(jsonb_build_object('grade', c.grade, 'klass', c.klass, 'mine', COALESCE(c.teacher_id = v_me, false),
          'kids', (SELECT count(*) FROM sch_class_kids k WHERE k.school_id = v_sid AND k.year = v_y AND k.grade = c.grade AND k.klass = c.klass AND NOT k.out))
          ORDER BY COALESCE(c.teacher_id = v_me, false) DESC, c.grade, c.klass)
        FROM sch_class c WHERE c.school_id = v_sid AND c.year = v_y AND c.klass !~ '^[*+]' AND (v_all OR c.teacher_id = v_me)), '[]'::jsonb));
END $fn$;

-- 보내기. p_qs = [{t,k,o,n,a,x,m,mq,c}]. 같은 문제지(p_ref)를 다시 보내면 그 자리를 고친다. 이미 푼 아이가 있으면 문제는 못 바꾼다.
CREATE OR REPLACE FUNCTION sch_quiz_send(p_grade int, p_klass text, p_ref text, p_title text, p_no int, p_day date, p_qs jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year(); q sch_quiz; v_body jsonb; v_key jsonb; v_code text; v_n int; v_id uuid;
BEGIN
  IF NOT sch_quiz_can(v_y, p_grade, p_klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM sch_class_kids k WHERE k.school_id = v_sid AND k.year = v_y AND k.grade = p_grade AND k.klass = p_klass AND NOT k.out) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'no_kids'); END IF;
  IF p_day IS NULL OR length(COALESCE(p_ref,'')) NOT BETWEEN 1 AND 80 OR btrim(COALESCE(p_title,'')) = '' OR jsonb_typeof(p_qs) IS DISTINCT FROM 'array' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'bad'); END IF;
  IF jsonb_array_length(p_qs) NOT BETWEEN 1 AND 12 OR length(p_qs::text) > 200000 OR EXISTS (SELECT 1 FROM jsonb_array_elements(p_qs) x WHERE NOT sch_quiz_q_ok(x)) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'bad'); END IF;
  SELECT jsonb_agg(jsonb_build_object('t', x->'t', 'k', x->'k', 'o', COALESCE(x->'o', '[]'::jsonb), 'n', COALESCE(x->'n', 'false'::jsonb)) ORDER BY i),
         jsonb_agg(jsonb_build_object('a', x->'a', 'x', COALESCE(x->'x', '[]'::jsonb), 'm', x->'m', 'mq', x->'mq', 'c', x->'c') ORDER BY i)
    INTO v_body, v_key FROM jsonb_array_elements(p_qs) WITH ORDINALITY AS e(x, i);

  SELECT * INTO q FROM sch_quiz WHERE school_id = v_sid AND year = v_y AND grade = p_grade AND klass = p_klass AND ref = p_ref FOR UPDATE;
  IF FOUND THEN
    SELECT count(*) INTO v_n FROM sch_quiz_results WHERE quiz_id = q.id;
    IF v_n > 0 AND (q.body IS DISTINCT FROM v_body OR q.key IS DISTINCT FROM v_key) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'has_results', 'id', q.id, 'code', q.code, 'n', v_n); END IF;
    UPDATE sch_quiz SET title = left(btrim(p_title), 120), no = p_no, day = p_day, body = v_body, key = v_key, open = true WHERE id = q.id;
    RETURN jsonb_build_object('ok', true, 'id', q.id, 'code', q.code, 'again', true);
  END IF;
  LOOP
    v_code := lpad(floor(random() * 1000000)::int::text, 6, '0');
    EXIT WHEN NOT EXISTS (SELECT 1 FROM sch_quiz WHERE code = v_code);
  END LOOP;
  INSERT INTO sch_quiz (school_id, year, grade, klass, ref, code, title, no, day, body, key, created_by)
  VALUES (v_sid, v_y, p_grade, p_klass, p_ref, v_code, left(btrim(p_title), 120), p_no, p_day, v_body, v_key, v_me) RETURNING id INTO v_id;
  RETURN jsonb_build_object('ok', true, 'id', v_id, 'code', v_code);
END $fn$;

-- 이 반에 보낸 것 목록
CREATE OR REPLACE FUNCTION sch_quiz_list(p_grade int, p_klass text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year();
BEGIN
  IF NOT sch_quiz_can(v_y, p_grade, p_klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN jsonb_build_object('year', v_y, 'grade', p_grade, 'klass', p_klass,
    'kids', (SELECT count(*) FROM sch_class_kids k WHERE k.school_id = v_sid AND k.year = v_y AND k.grade = p_grade AND k.klass = p_klass AND NOT k.out),
    'items', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'ref', q.ref, 'code', q.code, 'title', q.title, 'no', q.no, 'day', q.day, 'open', q.open, 'total', jsonb_array_length(q.body),
          'done', (SELECT count(*) FROM sch_quiz_results r WHERE r.quiz_id = q.id),
          'seen', (SELECT count(*) FROM sch_quiz_results r WHERE r.quiz_id = q.id AND r.seen_at IS NOT NULL),
          'sum',  (SELECT COALESCE(sum(r.score), 0) FROM sch_quiz_results r WHERE r.quiz_id = q.id)) ORDER BY q.day DESC, q.created_at DESC)
        FROM sch_quiz q WHERE q.school_id = v_sid AND q.year = v_y AND q.grade = p_grade AND q.klass = p_klass), '[]'::jsonb));
END $fn$;

-- 보낸 것 하나: 문제·답과 아이마다의 결과 (아직 안 낸 아이도 줄이 있다)
CREATE OR REPLACE FUNCTION sch_quiz_get(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); q sch_quiz;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE id = p_id AND school_id = kedu_my_school_id();
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF NOT sch_quiz_can(q.year, q.grade, q.klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN jsonb_build_object(
    'quiz', jsonb_build_object('id', q.id, 'code', q.code, 'title', q.title, 'no', q.no, 'day', q.day, 'open', q.open, 'grade', q.grade, 'klass', q.klass, 'body', q.body, 'key', q.key),
    'rows', COALESCE((SELECT jsonb_agg(jsonb_build_object('num', COALESCE(k.num, r.num), 'name', COALESCE(k.name, r.name), 'out', COALESCE(k.out, true), 'done', r.quiz_id IS NOT NULL,
          'score', r.score, 'total', r.total, 'secs', r.secs, 'at', r.submitted_at, 'seen', r.seen_at, 'answers', r.answers, 'marks', r.marks) ORDER BY COALESCE(k.num, r.num))
        FROM (SELECT * FROM sch_class_kids WHERE school_id = q.school_id AND year = q.year AND grade = q.grade AND klass = q.klass) k
        FULL JOIN (SELECT * FROM sch_quiz_results WHERE quiz_id = q.id) r ON r.num = k.num
       WHERE r.quiz_id IS NOT NULL OR NOT k.out), '[]'::jsonb));
END $fn$;

-- 열기·닫기 / 지우기 / 한 아이를 다시 풀게 하기
CREATE OR REPLACE FUNCTION sch_quiz_set(p_id uuid, p_open boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); q sch_quiz;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE id = p_id AND school_id = kedu_my_school_id();
  IF NOT FOUND OR NOT sch_quiz_can(q.year, q.grade, q.klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE sch_quiz SET open = COALESCE(p_open, true) WHERE id = p_id;
  DELETE FROM sch_quiz_fails WHERE quiz_id = p_id;   -- 닫았다 열면 막힌 번호도 풀린다
  RETURN true;
END $fn$;
CREATE OR REPLACE FUNCTION sch_quiz_delete(p_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); q sch_quiz;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE id = p_id AND school_id = kedu_my_school_id();
  IF NOT FOUND OR NOT sch_quiz_can(q.year, q.grade, q.klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM sch_quiz WHERE id = p_id;
  RETURN true;
END $fn$;
CREATE OR REPLACE FUNCTION sch_quiz_reset(p_id uuid, p_num int) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); q sch_quiz;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE id = p_id AND school_id = kedu_my_school_id();
  IF NOT FOUND OR NOT sch_quiz_can(q.year, q.grade, q.klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM sch_quiz_fails WHERE quiz_id = p_id AND num = p_num;
  DELETE FROM sch_quiz_results WHERE quiz_id = p_id AND num = p_num;
  RETURN FOUND;
END $fn$;

-- 학부모 주소: 아이마다 하나. 없는 아이는 이때 만든다. p_reset 에 번호를 주면 그 아이 주소를 새로 만든다(옛 주소는 못 쓰게 된다).
CREATE OR REPLACE FUNCTION sch_quiz_links(p_grade int, p_klass text, p_reset int DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_y int := sch_class_year();
BEGIN
  IF NOT sch_quiz_can(v_y, p_grade, p_klass) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_reset IS NOT NULL THEN DELETE FROM sch_quiz_links WHERE school_id = v_sid AND year = v_y AND grade = p_grade AND klass = p_klass AND num = p_reset; END IF;
  INSERT INTO sch_quiz_links (school_id, year, grade, klass, num, token)
  SELECT v_sid, v_y, p_grade, p_klass, k.num, replace(gen_random_uuid()::text, '-', '')
    FROM sch_class_kids k WHERE k.school_id = v_sid AND k.year = v_y AND k.grade = p_grade AND k.klass = p_klass AND NOT k.out
  ON CONFLICT (school_id, year, grade, klass, num) DO NOTHING;
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('num', k.num, 'name', k.name, 'token', l.token,
            'seen', (SELECT max(r.seen_at) FROM sch_quiz_results r JOIN sch_quiz q ON q.id = r.quiz_id
                      WHERE q.school_id = v_sid AND q.year = v_y AND q.grade = p_grade AND q.klass = p_klass AND r.num = k.num)) ORDER BY k.num)
      FROM sch_class_kids k JOIN sch_quiz_links l ON l.school_id = k.school_id AND l.year = k.year AND l.grade = k.grade AND l.klass = k.klass AND l.num = k.num
     WHERE k.school_id = v_sid AND k.year = v_y AND k.grade = p_grade AND k.klass = p_klass AND NOT k.out), '[]'::jsonb);
END $fn$;

-- 기록부에 넣을 점수: 내가 담임인 반의 수학박사 [{day,total,no,scores:{번호:점수}}]
CREATE OR REPLACE FUNCTION sch_quiz_scores(p_year int) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('day', q.day, 'no', q.no, 'total', jsonb_array_length(q.body),
            'scores', COALESCE((SELECT jsonb_object_agg(r.num, r.score) FROM sch_quiz_results r WHERE r.quiz_id = q.id), '{}'::jsonb)) ORDER BY q.day, q.created_at)
      FROM sch_quiz q JOIN sch_class c ON c.school_id = q.school_id AND c.year = q.year AND c.grade = q.grade AND c.klass = q.klass
     WHERE q.school_id = v_sid AND q.year = p_year AND q.kind = 'mathdr' AND c.teacher_id = v_me AND c.klass !~ '^[*+]'), '[]'::jsonb);
END $fn$;

-- ══ 아이 창구 (로그인 없음) ═══════════════════════════════════
-- 여섯 자리 번호가 맞나. 맞으면 제목과 반, 번호판에 그릴 끝 번호만 알려 준다(이름은 주지 않는다).
CREATE OR REPLACE FUNCTION sch_quiz_open(p_code text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE q sch_quiz;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE code = regexp_replace(COALESCE(p_code,''), '\D', '', 'g');
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'code'); END IF;
  RETURN jsonb_build_object('ok', true, 'open', q.open, 'title', q.title, 'grade', q.grade, 'klass', q.klass, 'count', jsonb_array_length(q.body),
    'max', (SELECT COALESCE(max(k.num), 0) FROM sch_class_kids k WHERE k.school_id = q.school_id AND k.year = q.year AND k.grade = q.grade AND k.klass = q.klass AND NOT k.out));
END $fn$;

-- 들어오기: 번호와 이름이 명단과 맞아야 문제를 준다. 이미 냈으면 채점 결과를 준다.
CREATE OR REPLACE FUNCTION sch_quiz_enter(p_code text, p_num int, p_name text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE q sch_quiz; r sch_quiz_results; v_name text;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE code = regexp_replace(COALESCE(p_code,''), '\D', '', 'g');
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'code'); END IF;
  IF (SELECT count(*) FROM sch_quiz_fails f WHERE f.quiz_id = q.id AND f.num = COALESCE(p_num, 0) AND f.at > now() - interval '10 minutes') >= 10 THEN RETURN jsonb_build_object('ok', false, 'reason', 'slow'); END IF;
  v_name := sch_quiz_kid(q, p_num, p_name);
  IF v_name IS NULL THEN
    INSERT INTO sch_quiz_fails (quiz_id, num) VALUES (q.id, COALESCE(p_num, 0));
    DELETE FROM sch_quiz_fails WHERE at < now() - interval '1 day';
    RETURN jsonb_build_object('ok', false, 'reason', 'name');
  END IF;
  SELECT * INTO r FROM sch_quiz_results WHERE quiz_id = q.id AND num = p_num;
  IF FOUND THEN RETURN jsonb_build_object('ok', true, 'done', true, 'result', sch_quiz_view(q, r, false)); END IF;
  IF NOT q.open THEN RETURN jsonb_build_object('ok', false, 'reason', 'closed'); END IF;
  RETURN jsonb_build_object('ok', true, 'done', false, 'title', q.title, 'name', v_name, 'qs', q.body);
END $fn$;

-- 내기: 채점해서 남기고 결과를 돌려준다. 이미 냈으면 처음 낸 것을 그대로 돌려준다.
CREATE OR REPLACE FUNCTION sch_quiz_submit(p_code text, p_num int, p_name text, p_answers jsonb, p_secs int DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE q sch_quiz; r sch_quiz_results; v_name text; v_ans jsonb; v_marks jsonb;
BEGIN
  SELECT * INTO q FROM sch_quiz WHERE code = regexp_replace(COALESCE(p_code,''), '\D', '', 'g');
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'code'); END IF;
  IF (SELECT count(*) FROM sch_quiz_fails f WHERE f.quiz_id = q.id AND f.num = COALESCE(p_num, 0) AND f.at > now() - interval '10 minutes') >= 10 THEN RETURN jsonb_build_object('ok', false, 'reason', 'slow'); END IF;
  v_name := sch_quiz_kid(q, p_num, p_name);
  IF v_name IS NULL THEN INSERT INTO sch_quiz_fails (quiz_id, num) VALUES (q.id, COALESCE(p_num, 0)); RETURN jsonb_build_object('ok', false, 'reason', 'name'); END IF;
  SELECT * INTO r FROM sch_quiz_results WHERE quiz_id = q.id AND num = p_num;
  IF NOT FOUND THEN
    IF NOT q.open THEN RETURN jsonb_build_object('ok', false, 'reason', 'closed'); END IF;
    v_ans := sch_quiz_clean(q.body, p_answers); v_marks := sch_quiz_mark(q.key, v_ans);
    INSERT INTO sch_quiz_results (quiz_id, num, name, answers, marks, score, total, secs)
    VALUES (q.id, p_num, v_name, v_ans, v_marks, (SELECT count(*) FROM jsonb_array_elements(v_marks) m WHERE m = 'true'::jsonb), jsonb_array_length(q.body),
            CASE WHEN p_secs BETWEEN 0 AND 86400 THEN p_secs END)
    ON CONFLICT (quiz_id, num) DO NOTHING;
    SELECT * INTO r FROM sch_quiz_results WHERE quiz_id = q.id AND num = p_num;
  END IF;
  RETURN jsonb_build_object('ok', true, 'done', true, 'result', sch_quiz_view(q, r, false));
END $fn$;

-- ══ 학부모 창구 (로그인 없음) ═════════════════════════════════
-- 아이마다 따로인 긴 주소(token)로 그 아이 결과만. 열어 보면 「학부모 확인」이 남는다.
CREATE OR REPLACE FUNCTION sch_quiz_parent(p_token text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE l sch_quiz_links; v_new jsonb;
BEGIN
  IF length(COALESCE(p_token,'')) < 24 THEN RETURN jsonb_build_object('ok', false); END IF;
  SELECT * INTO l FROM sch_quiz_links WHERE token = p_token;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false); END IF;
  WITH u AS (UPDATE sch_quiz_results r SET seen_at = now() FROM sch_quiz q
              WHERE q.id = r.quiz_id AND q.school_id = l.school_id AND q.year = l.year AND q.grade = l.grade AND q.klass = l.klass AND r.num = l.num AND r.seen_at IS NULL
              RETURNING r.quiz_id)
  SELECT COALESCE(jsonb_agg(u.quiz_id), '[]'::jsonb) INTO v_new FROM u;
  RETURN jsonb_build_object('ok', true, 'school', (SELECT s.name FROM schools s WHERE s.id = l.school_id), 'year', l.year, 'grade', l.grade, 'klass', l.klass, 'num', l.num, 'new', v_new,
    'name', (SELECT k.name FROM sch_class_kids k WHERE k.school_id = l.school_id AND k.year = l.year AND k.grade = l.grade AND k.klass = l.klass AND k.num = l.num),
    'results', COALESCE((SELECT jsonb_agg(sch_quiz_view(q, r, true) ORDER BY q.day DESC, q.created_at DESC)
        FROM sch_quiz q JOIN sch_quiz_results r ON r.quiz_id = q.id
       WHERE q.school_id = l.school_id AND q.year = l.year AND q.grade = l.grade AND q.klass = l.klass AND r.num = l.num), '[]'::jsonb),
    'todo', COALESCE((SELECT jsonb_agg(jsonb_build_object('title', q.title, 'day', q.day) ORDER BY q.day DESC)
        FROM sch_quiz q WHERE q.school_id = l.school_id AND q.year = l.year AND q.grade = l.grade AND q.klass = l.klass AND q.open
         AND NOT EXISTS (SELECT 1 FROM sch_quiz_results r WHERE r.quiz_id = q.id AND r.num = l.num)), '[]'::jsonb));
END $fn$;

REVOKE ALL ON FUNCTION sch_quiz_norm(text), sch_quiz_same(text, text), sch_quiz_q_ok(jsonb), sch_quiz_clean(jsonb, jsonb), sch_quiz_mark(jsonb, jsonb), sch_quiz_can(int, int, text),
  sch_quiz_kid(sch_quiz, int, text), sch_quiz_view(sch_quiz, sch_quiz_results, boolean), sch_quiz_class(), sch_quiz_send(int, text, text, text, int, date, jsonb),
  sch_quiz_list(int, text), sch_quiz_get(uuid), sch_quiz_set(uuid, boolean), sch_quiz_delete(uuid), sch_quiz_reset(uuid, int), sch_quiz_links(int, text, int), sch_quiz_scores(int),
  sch_quiz_open(text), sch_quiz_enter(text, int, text), sch_quiz_submit(text, int, text, jsonb, int), sch_quiz_parent(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION sch_quiz_class(), sch_quiz_send(int, text, text, text, int, date, jsonb), sch_quiz_list(int, text), sch_quiz_get(uuid), sch_quiz_set(uuid, boolean),
  sch_quiz_delete(uuid), sch_quiz_reset(uuid, int), sch_quiz_links(int, text, int), sch_quiz_scores(int) TO authenticated;
GRANT EXECUTE ON FUNCTION sch_quiz_open(text), sch_quiz_enter(text, int, text), sch_quiz_submit(text, int, text, jsonb, int), sch_quiz_parent(text) TO anon, authenticated;

-- 검산: SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_quiz_%';  → 21
