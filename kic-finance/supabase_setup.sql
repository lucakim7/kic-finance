-- 1. 사용자 프로필 테이블 (Supabase auth.users 확장)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- 2. 재무 데이터 테이블
CREATE TABLE finance_data (
  id BIGSERIAL PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- 3. 변경 로그 테이블
CREATE TABLE change_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  username TEXT,
  action TEXT NOT NULL,
  section TEXT,
  before_data JSONB,
  after_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 초기 재무 데이터 행 삽입
INSERT INTO finance_data (data) VALUES ('{}');

-- RLS(Row Level Security) 활성화
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE change_logs ENABLE ROW LEVEL SECURITY;

-- profiles 정책
CREATE POLICY "본인 프로필 조회" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "관리자 전체 조회" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "관리자 삽입" ON profiles FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "관리자 수정" ON profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "관리자 삭제" ON profiles FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- finance_data 정책
CREATE POLICY "로그인 사용자 조회" ON finance_data FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "editor 이상 수정" ON finance_data FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
);

-- change_logs 정책
CREATE POLICY "로그인 사용자 조회" ON change_logs FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "로그인 사용자 삽입" ON change_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 신규 사용자 가입 시 profiles 자동 생성 함수
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, role)
  VALUES (NEW.id, NEW.email, 'viewer');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
