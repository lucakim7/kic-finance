-- KIC 재무 시스템 전용 테이블 (kic_ 접두어로 기존 iega 시스템과 분리)

-- 1. KIC 사용자 프로필
CREATE TABLE kic_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- 2. KIC 재무 데이터
CREATE TABLE kic_finance_data (
  id BIGSERIAL PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- 3. KIC 변경 로그
CREATE TABLE kic_change_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  username TEXT,
  action TEXT NOT NULL,
  section TEXT,
  before_data JSONB,
  after_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 초기 재무 데이터 행
INSERT INTO kic_finance_data (data) VALUES ('{}');

-- RLS 활성화
ALTER TABLE kic_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE kic_finance_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE kic_change_logs ENABLE ROW LEVEL SECURITY;

-- kic_profiles 정책
CREATE POLICY "kic_본인_조회" ON kic_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "kic_관리자_전체조회" ON kic_profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM kic_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "kic_관리자_삽입" ON kic_profiles FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM kic_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "kic_관리자_수정" ON kic_profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM kic_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "kic_관리자_삭제" ON kic_profiles FOR DELETE USING (
  EXISTS (SELECT 1 FROM kic_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- kic_finance_data 정책
CREATE POLICY "kic_로그인_조회" ON kic_finance_data FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "kic_editor이상_수정" ON kic_finance_data FOR UPDATE USING (
  EXISTS (SELECT 1 FROM kic_profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
);

-- kic_change_logs 정책
CREATE POLICY "kic_로그인_조회" ON kic_change_logs FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "kic_로그인_삽입" ON kic_change_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 신규 사용자 → kic_profiles 자동 생성 함수
CREATE OR REPLACE FUNCTION kic_handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO kic_profiles (id, username, role)
  VALUES (NEW.id, NEW.email, 'viewer')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER kic_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION kic_handle_new_user();
