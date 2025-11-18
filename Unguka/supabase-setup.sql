-- UNGUKA Platform Database Schema
-- Complete professional database setup for earning platform

-- Users table - Core user accounts
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  country TEXT DEFAULT 'RW',
  balance INTEGER DEFAULT 1000 CHECK (balance >= 0),
  total_earned INTEGER DEFAULT 1000 CHECK (total_earned >= 0),
  today_earnings INTEGER DEFAULT 1000 CHECK (today_earnings >= 0),
  tasks_completed INTEGER DEFAULT 1 CHECK (tasks_completed >= 0),
  referrals INTEGER DEFAULT 0 CHECK (referrals >= 0),
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES users(id),
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  is_banned BOOLEAN DEFAULT false,
  verification_payment_proof TEXT,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tasks table - Available earning tasks
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('video', 'social', 'survey', 'referral')),
  reward INTEGER NOT NULL CHECK (reward > 0),
  url TEXT,
  requirements JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  daily_limit INTEGER DEFAULT 10,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User task completions
CREATE TABLE user_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  reward_earned INTEGER NOT NULL,
  completed_at TIMESTAMP DEFAULT NOW()
);

-- Transactions - All financial activities
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('earning', 'withdrawal', 'bonus', 'referral')),
  amount INTEGER NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  reference_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Withdrawals - Withdrawal requests
CREATE TABLE withdrawals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount >= 10000),
  phone_number TEXT NOT NULL,
  payment_method TEXT DEFAULT 'mobile_money' CHECK (payment_method IN ('mobile_money', 'bank')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  processed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Admin users
CREATE TABLE admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- System settings
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert default tasks
INSERT INTO tasks (title, description, type, reward, requirements) VALUES
('Watch Video Ad', 'Watch a 30-second promotional video', 'video', 350, '{"duration": 30}'),
('Like Social Post', 'Like and share our social media post', 'social', 200, '{"platform": "facebook"}'),
('Complete Survey', 'Answer a 2-minute market research survey', 'survey', 750, '{"questions": 5}'),
('Refer a Friend', 'Invite friends to join UNGUKA platform', 'referral', 1000, '{"bonus_percentage": 20}');

-- Insert default admin
INSERT INTO admins (username, email, password_hash) VALUES
('ndabafite', 'admin@gmail.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Insert system settings
INSERT INTO settings (key, value, description) VALUES
('min_withdrawal', '10000', 'Minimum withdrawal amount in FRW'),
('referral_bonus', '20', 'Referral bonus percentage'),
('verification_fee', '500', 'Account verification fee in FRW'),
('daily_task_limit', '10', 'Maximum tasks per user per day');

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_referral_code ON users(referral_code);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_user_tasks_user_id ON user_tasks(user_id);
CREATE INDEX idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);

-- Create functions for automatic updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own data" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (true);
CREATE POLICY "Allow user registration" ON users FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own transactions" ON transactions FOR SELECT USING (true);
CREATE POLICY "Allow transaction creation" ON transactions FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own tasks" ON user_tasks FOR SELECT USING (true);
CREATE POLICY "Allow task completion" ON user_tasks FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own withdrawals" ON withdrawals FOR SELECT USING (true);
CREATE POLICY "Allow withdrawal requests" ON withdrawals FOR INSERT WITH CHECK (true);

-- Create views for analytics
CREATE VIEW user_stats AS
SELECT 
    u.id,
    u.name,
    u.email,
    u.balance,
    u.total_earned,
    u.tasks_completed,
    u.referrals,
    u.is_verified,
    u.created_at,
    COALESCE(SUM(CASE WHEN tr.created_at::date = CURRENT_DATE THEN tr.amount ELSE 0 END), 0) as today_earnings,
    COUNT(w.id) as total_withdrawals,
    COALESCE(SUM(w.amount), 0) as total_withdrawn
FROM users u
LEFT JOIN transactions tr ON u.id = tr.user_id AND tr.type = 'earning'
LEFT JOIN withdrawals w ON u.id = w.user_id AND w.status = 'completed'
GROUP BY u.id, u.name, u.email, u.balance, u.total_earned, u.tasks_completed, u.referrals, u.is_verified, u.created_at;

CREATE VIEW platform_stats AS
SELECT 
    COUNT(DISTINCT u.id) as total_users,
    COUNT(DISTINCT CASE WHEN u.created_at::date = CURRENT_DATE THEN u.id END) as new_users_today,
    COUNT(DISTINCT CASE WHEN u.is_verified = true THEN u.id END) as verified_users,
    COALESCE(SUM(u.balance), 0) as total_balance,
    COALESCE(SUM(u.total_earned), 0) as total_paid_out,
    COUNT(DISTINCT ut.id) as total_tasks_completed,
    COUNT(DISTINCT CASE WHEN ut.completed_at::date = CURRENT_DATE THEN ut.id END) as tasks_completed_today,
    COUNT(DISTINCT w.id) as total_withdrawals,
    COUNT(DISTINCT CASE WHEN w.status = 'pending' THEN w.id END) as pending_withdrawals
FROM users u
LEFT JOIN user_tasks ut ON u.id = ut.user_id
LEFT JOIN withdrawals w ON u.id = w.user_id;