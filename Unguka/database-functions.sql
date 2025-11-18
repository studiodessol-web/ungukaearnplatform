-- Additional database functions for UNGUKA platform
-- Run these in your Supabase SQL editor after the main schema

-- Function to increment referrals
CREATE OR REPLACE FUNCTION increment_referrals(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE users SET referrals = referrals + 1 WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update user balance and stats
CREATE OR REPLACE FUNCTION update_user_balance(user_id UUID, amount INTEGER)
RETURNS void AS $$
BEGIN
  UPDATE users SET 
    balance = balance + amount,
    total_earned = total_earned + amount,
    tasks_completed = tasks_completed + 1,
    today_earnings = today_earnings + amount
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to reset daily earnings (run daily via cron)
CREATE OR REPLACE FUNCTION reset_daily_earnings()
RETURNS void AS $$
BEGIN
  UPDATE users SET today_earnings = 0;
END;
$$ LANGUAGE plpgsql;

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    code := upper(substring(md5(random()::text) from 1 for 6));
    SELECT EXISTS(SELECT 1 FROM users WHERE referral_code = code) INTO exists;
    EXIT WHEN NOT exists;
  END LOOP;
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate referral code on user creation
CREATE OR REPLACE FUNCTION auto_generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := generate_referral_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_referral_code
  BEFORE INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_referral_code();