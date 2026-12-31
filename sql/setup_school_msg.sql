-- ============================================================
-- 금성프로젝트(학교 업무) — 메신저 (준호 2026-12-31 「메신져지」)
-- 먼저 실행돼 있어야 하는 것: setup_school_sign.sql(#60) · setup_school_people.sql(#61) · setup_school_send.sql(#62, 받는 사람 묶음 고르기). 여러 번 실행해도 된다.
--   · 방(sch_msg_rooms): 둘이 나누는 방(dm)과 단체방(group). 방에 든 사람만 읽는다. **학교 관리자도 남의 대화를 볼 길이 없다**(점검 스위치 sch_check_all 과도 무관).
--   · 여럿에게 한꺼번에(전체 · 학년 · 부서): 한 사람씩의 dm 방에 같은 글을 넣고 bulk_id 로 묶는다 → 답장은 보낸 사람에게만 가고, 보낸 사람은 누가 읽었는지 한눈에 본다.
--   · 읽음은 방마다 「어디까지 읽었나」(read_id) 하나로 센다.
-- ============================================================
CREATE TABLE IF NOT EXISTS sch_msg_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  kind       text NOT NULL CHECK (kind IN ('dm','group')),
  name       text NOT NULL DEFAULT '',
  dm_key     text UNIQUE,
  created_by uuid REFERENCES teachers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sch_msg_members (
  room_id    uuid NOT NULL REFERENCES sch_msg_rooms(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  read_id    bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (room_id, teacher_id)
);
CREATE INDEX IF NOT EXISTS sch_msg_members_t ON sch_msg_members (teacher_id);
CREATE TABLE IF NOT EXISTS sch_msg_bulks (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id  text NOT NULL,
  sender     uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  label      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sch_msgs (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id    uuid NOT NULL REFERENCES sch_msg_rooms(id) ON DELETE CASCADE,
  sender     uuid REFERENCES teachers(id) ON DELETE SET NULL,
  body       text NOT NULL DEFAULT '',
  file       jsonb,
  bulk_id    uuid REFERENCES sch_msg_bulks(id) ON DELETE SET NULL,
  gone       boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sch_msgs_room ON sch_msgs (room_id, id);
CREATE INDEX IF NOT EXISTS sch_msgs_bulk ON sch_msgs (bulk_id) WHERE bulk_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS sch_msgs_file ON sch_msgs ((file->>'path')) WHERE file IS NOT NULL;
ALTER TABLE sch_msg_rooms   ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_msg_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_msg_bulks   ENABLE ROW LEVEL SECURITY;
ALTER TABLE sch_msgs        ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sch_msg_rooms, sch_msg_members, sch_msg_bulks, sch_msgs FROM anon, authenticated;

-- 안쪽 함수: 둘의 방 찾기(없으면 만들기)
CREATE OR REPLACE FUNCTION sch_msg_dm(p_sid text, p_a uuid, p_b uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_k text := least(p_a, p_b)::text || ':' || greatest(p_a, p_b)::text; v_id uuid;
BEGIN
  INSERT INTO sch_msg_rooms (school_id, kind, dm_key, created_by) VALUES (p_sid, 'dm', v_k, p_a) ON CONFLICT (dm_key) DO NOTHING;
  SELECT id INTO v_id FROM sch_msg_rooms WHERE dm_key = v_k;
  INSERT INTO sch_msg_members (room_id, teacher_id) VALUES (v_id, p_a), (v_id, p_b) ON CONFLICT DO NOTHING;
  RETURN v_id;
END $fn$;
-- 안쪽 함수: 붙인 파일은 내 자리(학교 id/내 id/…)에 올린 것만
CREATE OR REPLACE FUNCTION sch_msg_ok(p_sid text, p_me uuid, p_body text, p_file jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT length(COALESCE(p_body,'')) <= 4000 AND (btrim(COALESCE(p_body,'')) <> '' OR p_file IS NOT NULL)
     AND (p_file IS NULL OR COALESCE((p_file->>'path') LIKE p_sid || '/' || p_me::text || '/%' AND position('..' in p_file->>'path') = 0 AND btrim(p_file->>'name') <> '' AND length(p_file::text) < 1500, false))
$fn$;

-- 대화 목록 · 선생님 목록 · 내가 여럿에게 보낸 것
CREATE OR REPLACE FUNCTION sch_msg_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  RETURN jsonb_build_object('me', v_me, 'school_id', v_sid,
    'teachers', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,''), 'position', COALESCE(p.position,'teacher'), 'dept', p.dept, 'dept_role', p.dept_role, 'grade', p.grade, 'grade_head', COALESCE(p.grade_head,false)) ORDER BY t.name)
        FROM teachers t LEFT JOIN sch_people p ON p.teacher_id = t.id WHERE t.school_id = v_sid AND t.approval IN ('auto','approved') AND t.id <> v_me), '[]'::jsonb),
    'rooms', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', r.id, 'kind', r.kind,
          'name', CASE WHEN r.kind = 'group' AND r.name <> '' THEN r.name ELSE COALESCE((SELECT string_agg(COALESCE(t.name,''), ', ' ORDER BY t.name) FROM sch_msg_members o JOIN teachers t ON t.id = o.teacher_id WHERE o.room_id = r.id AND o.teacher_id <> v_me), '나간 선생님') END,
          'n', (SELECT count(*) FROM sch_msg_members o WHERE o.room_id = r.id),
          'last', CASE WHEN l.gone THEN '지운 메시지입니다' WHEN btrim(l.body) <> '' THEN left(l.body, 80) WHEN l.file IS NOT NULL THEN '파일: ' || (l.file->>'name') ELSE '' END,
          'last_mine', COALESCE(l.sender = v_me, false), 'at', COALESCE(l.created_at, r.created_at),
          'unread', (SELECT count(*) FROM sch_msgs u WHERE u.room_id = r.id AND u.id > m.read_id AND u.sender IS DISTINCT FROM v_me AND NOT u.gone)) ORDER BY COALESCE(l.created_at, r.created_at) DESC)
        FROM sch_msg_members m JOIN sch_msg_rooms r ON r.id = m.room_id
        LEFT JOIN LATERAL (SELECT * FROM sch_msgs x WHERE x.room_id = r.id AND NOT (x.bulk_id IS NOT NULL AND x.sender IS NOT DISTINCT FROM v_me) ORDER BY x.id DESC LIMIT 1) l ON true
       WHERE m.teacher_id = v_me AND r.school_id = v_sid AND (r.kind = 'group' OR l.id IS NOT NULL)), '[]'::jsonb),
    'bulks', COALESCE((SELECT jsonb_agg(b.j ORDER BY b.at DESC) FROM (
        SELECT k.created_at AS at, jsonb_build_object('id', k.id, 'label', k.label, 'at', k.created_at, 'body', left(min(x.body), 80), 'file', min(x.file->>'name'), 'n', count(*), 'read', count(*) FILTER (WHERE o.read_id >= x.id)) AS j
          FROM sch_msg_bulks k JOIN sch_msgs x ON x.bulk_id = k.id AND NOT x.gone JOIN sch_msg_members o ON o.room_id = x.room_id AND o.teacher_id <> v_me
         WHERE k.sender = v_me GROUP BY k.id ORDER BY k.created_at DESC LIMIT 30) b), '[]'::jsonb));
END $fn$;

-- 한 선생님과 방 열기
CREATE OR REPLACE FUNCTION sch_msg_open(p_teacher uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id();
BEGIN
  IF p_teacher = v_me OR NOT EXISTS (SELECT 1 FROM teachers WHERE id = p_teacher AND school_id = v_sid AND approval IN ('auto','approved')) THEN RETURN NULL; END IF;
  RETURN sch_msg_dm(v_sid, v_me, p_teacher);
END $fn$;

-- 단체방 만들기
CREATE OR REPLACE FUNCTION sch_msg_group(p_name text, p_target jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_id uuid;
BEGIN
  IF (SELECT count(*) FROM sch_send_resolve(v_sid, p_target) x WHERE x <> v_me) < 1 THEN RETURN NULL; END IF;
  INSERT INTO sch_msg_rooms (school_id, kind, name, created_by) VALUES (v_sid, 'group', left(btrim(COALESCE(p_name,'')), 40), v_me) RETURNING id INTO v_id;
  INSERT INTO sch_msg_members (room_id, teacher_id) SELECT v_id, v_me UNION SELECT v_id, x FROM sch_send_resolve(v_sid, p_target) x;
  RETURN v_id;
END $fn$;

-- 방에 보내기
CREATE OR REPLACE FUNCTION sch_msg_send(p_room uuid, p_body text, p_file jsonb DEFAULT NULL) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_id bigint;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM sch_msg_members m JOIN sch_msg_rooms r ON r.id = m.room_id WHERE m.room_id = p_room AND m.teacher_id = v_me AND r.school_id = v_sid) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT sch_msg_ok(v_sid, v_me, p_body, p_file) THEN RETURN NULL; END IF;
  INSERT INTO sch_msgs (room_id, sender, body, file) VALUES (p_room, v_me, COALESCE(p_body,''), p_file) RETURNING id INTO v_id;
  UPDATE sch_msg_members SET read_id = GREATEST(read_id, v_id) WHERE room_id = p_room AND teacher_id = v_me;
  RETURN v_id;
END $fn$;

-- 여럿에게 한 사람씩 보내기. 받은 사람 수를 돌려준다
CREATE OR REPLACE FUNCTION sch_msg_bulk(p_target jsonb, p_label text, p_body text, p_file jsonb DEFAULT NULL) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); v_b uuid; v_t uuid; v_n int := 0;
BEGIN
  IF NOT sch_msg_ok(v_sid, v_me, p_body, p_file) THEN RETURN -1; END IF;
  IF NOT EXISTS (SELECT 1 FROM sch_send_resolve(v_sid, p_target) x WHERE x <> v_me) THEN RETURN 0; END IF;
  INSERT INTO sch_msg_bulks (school_id, sender, label) VALUES (v_sid, v_me, left(COALESCE(p_label,''), 120)) RETURNING id INTO v_b;
  FOR v_t IN SELECT x FROM sch_send_resolve(v_sid, p_target) x WHERE x <> v_me ORDER BY x LOOP
    INSERT INTO sch_msgs (room_id, sender, body, file, bulk_id) VALUES (sch_msg_dm(v_sid, v_me, v_t), v_me, COALESCE(p_body,''), p_file, v_b);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END $fn$;

-- 방 열어 보기: 뒤에서 p_limit 개. 앞서 받은 것(p_sig)과 같으면 {same:true} 만 돌려준다
CREATE OR REPLACE FUNCTION sch_msg_get(p_room uuid, p_limit int DEFAULT 60, p_sig text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_sid text := kedu_my_school_id(); r sch_msg_rooms; v jsonb; v_l int := LEAST(GREATEST(COALESCE(p_limit,60),1),1000); v_sig text;
BEGIN
  SELECT x.* INTO r FROM sch_msg_rooms x JOIN sch_msg_members m ON m.room_id = x.id WHERE x.id = p_room AND m.teacher_id = v_me AND x.school_id = v_sid;
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  v := jsonb_build_object('id', r.id, 'kind', r.kind, 'name', r.name,
    'members', (SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,''), 'read', m.read_id) ORDER BY t.name) FROM sch_msg_members m JOIN teachers t ON t.id = m.teacher_id WHERE m.room_id = r.id AND m.teacher_id <> v_me),
    'more', (SELECT count(*) > v_l FROM sch_msgs WHERE room_id = r.id),
    'msgs', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'mine', COALESCE(q.sender = v_me, false), 'from', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = q.sender), 'at', q.created_at, 'bulk', q.bulk_id IS NOT NULL)
          || CASE WHEN q.gone THEN '{"gone":true}'::jsonb ELSE jsonb_build_object('body', q.body, 'file', q.file) END ORDER BY q.id)
        FROM (SELECT * FROM sch_msgs WHERE room_id = r.id ORDER BY id DESC LIMIT v_l) q), '[]'::jsonb));
  v_sig := md5(v::text);
  IF v_sig = p_sig THEN RETURN '{"same":true}'::jsonb; END IF;
  RETURN v || jsonb_build_object('sig', v_sig);
END $fn$;

CREATE OR REPLACE FUNCTION sch_msg_read(p_room uuid, p_id bigint) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  UPDATE sch_msg_members SET read_id = LEAST(p_id, (SELECT max(id) FROM sch_msgs WHERE room_id = p_room)) WHERE room_id = p_room AND teacher_id = v_me AND read_id < p_id;
END $fn$;

-- 여럿에게 보낸 것: 누가 읽었나 (보낸 사람만)
CREATE OR REPLACE FUNCTION sch_msg_bulk_get(p_bulk uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); k sch_msg_bulks;
BEGIN
  SELECT * INTO k FROM sch_msg_bulks WHERE id = p_bulk AND sender = v_me;
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN jsonb_build_object('id', k.id, 'label', k.label, 'at', k.created_at,
    'body', (SELECT body FROM sch_msgs WHERE bulk_id = k.id AND NOT gone LIMIT 1), 'file', (SELECT file FROM sch_msgs WHERE bulk_id = k.id AND NOT gone LIMIT 1),
    'to', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', COALESCE(t.name,''), 'read', o.read_id >= x.id) ORDER BY t.name)
             FROM sch_msgs x JOIN sch_msg_members o ON o.room_id = x.room_id AND o.teacher_id <> v_me JOIN teachers t ON t.id = o.teacher_id WHERE x.bulk_id = k.id AND NOT x.gone), '[]'::jsonb));
END $fn$;

-- 내가 보낸 것 지우기 (글과 파일 이름까지 서버에서 비운다). p_bulk 를 주면 여럿에게 보낸 것 모두
CREATE OR REPLACE FUNCTION sch_msg_delete(p_id bigint, p_bulk uuid DEFAULT NULL) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me(); v_n int;
BEGIN
  UPDATE sch_msgs SET gone = true, body = '', file = NULL WHERE sender = v_me AND NOT gone AND ((p_bulk IS NULL AND id = p_id) OR (p_bulk IS NOT NULL AND bulk_id = p_bulk));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;

-- 단체방 나가기 (아무도 안 남으면 방을 지운다)
CREATE OR REPLACE FUNCTION sch_msg_leave(p_room uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  DELETE FROM sch_msg_members m USING sch_msg_rooms r WHERE r.id = m.room_id AND r.kind = 'group' AND m.room_id = p_room AND m.teacher_id = v_me;
  IF NOT FOUND THEN RETURN false; END IF;
  DELETE FROM sch_msg_rooms r WHERE r.id = p_room AND NOT EXISTS (SELECT 1 FROM sch_msg_members m WHERE m.room_id = r.id);
  RETURN true;
END $fn$;

-- 새 메시지 살피기: 안 읽은 수와, p_after 뒤에 온 것 몇 개(누가 보냈는지만 — 교실 전자칠판에 화면이 떠 있을 수 있어 내용은 주지 않는다)
CREATE OR REPLACE FUNCTION sch_msg_poll(p_after bigint DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_me uuid := sch_sign_me();
BEGIN
  RETURN (WITH u AS (SELECT x.id, x.room_id, x.sender FROM sch_msg_members m JOIN sch_msgs x ON x.room_id = m.room_id AND x.id > m.read_id WHERE m.teacher_id = v_me AND x.sender IS DISTINCT FROM v_me AND NOT x.gone)
    SELECT jsonb_build_object('n', (SELECT count(*) FROM u), 'max', COALESCE((SELECT max(id) FROM u), 0),
      'new', CASE WHEN p_after IS NULL THEN '[]'::jsonb ELSE COALESCE((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'room', q.room_id, 'from', (SELECT COALESCE(t.name,'') FROM teachers t WHERE t.id = q.sender)) ORDER BY q.id)
         FROM (SELECT * FROM u WHERE id > p_after ORDER BY id DESC LIMIT 3) q), '[]'::jsonb) END));
END $fn$;

-- 붙인 파일은 그 방에 든 사람만 받는다 (저장소 정책이 쓴다)
CREATE OR REPLACE FUNCTION sch_msg_can_read(p_path text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT kedu_teacher_approved() AND EXISTS (SELECT 1 FROM sch_msgs x JOIN sch_msg_members m ON m.room_id = x.room_id WHERE x.file->>'path' = p_path AND NOT x.gone AND m.teacher_id = cw_my_teacher_id())
$fn$;

REVOKE ALL ON FUNCTION sch_msg_dm(text,uuid,uuid), sch_msg_ok(text,uuid,text,jsonb), sch_msg_list(), sch_msg_open(uuid), sch_msg_group(text,jsonb), sch_msg_send(uuid,text,jsonb), sch_msg_bulk(jsonb,text,text,jsonb),
  sch_msg_get(uuid,int,text), sch_msg_read(uuid,bigint), sch_msg_bulk_get(uuid), sch_msg_delete(bigint,uuid), sch_msg_leave(uuid), sch_msg_poll(bigint), sch_msg_can_read(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION sch_msg_dm(text,uuid,uuid), sch_msg_ok(text,uuid,text,jsonb) FROM authenticated;
GRANT EXECUTE ON FUNCTION sch_msg_list(), sch_msg_open(uuid), sch_msg_group(text,jsonb), sch_msg_send(uuid,text,jsonb), sch_msg_bulk(jsonb,text,text,jsonb), sch_msg_get(uuid,int,text), sch_msg_read(uuid,bigint),
  sch_msg_bulk_get(uuid), sch_msg_delete(bigint,uuid), sch_msg_leave(uuid), sch_msg_poll(bigint), sch_msg_can_read(text) TO authenticated;

DO $do$
BEGIN
  IF to_regclass('storage.objects') IS NOT NULL AND to_regclass('storage.buckets') IS NOT NULL THEN
    EXECUTE $p$INSERT INTO storage.buckets (id, name, public, file_size_limit) VALUES ('schoolmsg', 'schoolmsg', false, 20971520)
               ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = EXCLUDED.file_size_limit$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolmsg_read" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolmsg_read" ON storage.objects FOR SELECT TO authenticated
      USING (bucket_id = 'schoolmsg' AND (((storage.foldername(name))[1] = kedu_my_school_id() AND (storage.foldername(name))[2] = cw_my_teacher_id()::text) OR sch_msg_can_read(name)))$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolmsg_insert" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolmsg_insert" ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'schoolmsg' AND kedu_teacher_approved() AND (storage.foldername(name))[1] = kedu_my_school_id() AND (storage.foldername(name))[2] = cw_my_teacher_id()::text)$p$;
    EXECUTE 'DROP POLICY IF EXISTS "schoolmsg_delete" ON storage.objects';
    EXECUTE $p$CREATE POLICY "schoolmsg_delete" ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'schoolmsg' AND (storage.foldername(name))[1] = kedu_my_school_id() AND (storage.foldername(name))[2] = cw_my_teacher_id()::text)$p$;
  END IF;
END $do$;
-- 검산: 함수 14 + 저장소 정책 3 = 17
--   SELECT (SELECT count(*) FROM pg_proc WHERE proname LIKE 'sch_msg_%') + (SELECT count(*) FROM pg_policies WHERE policyname LIKE 'schoolmsg_%');  → 17
