-- Migration: Create onboarding_state table
-- Description: Tracks user onboarding progress for AI Orchestra Gateway

CREATE TABLE IF NOT EXISTS onboarding_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  
  -- Onboarding Status
  is_complete BOOLEAN DEFAULT FALSE,
  skipped_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Step Completion Flags
  step_welcome_seen BOOLEAN DEFAULT FALSE,
  step_apikey_created BOOLEAN DEFAULT FALSE,
  step_playground_used BOOLEAN DEFAULT FALSE,
  step_dashboard_explored BOOLEAN DEFAULT FALSE,
  step_plan_selected BOOLEAN DEFAULT FALSE,
  
  -- Progress Tracking
  current_step INTEGER DEFAULT 1 CHECK (current_step >= 1 AND current_step <= 5),
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_onboarding_state_user_id ON onboarding_state(user_id);

-- Enable Row Level Security
ALTER TABLE onboarding_state ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own onboarding state"
  ON onboarding_state FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own onboarding state"
  ON onboarding_state FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own onboarding state"
  ON onboarding_state FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_onboarding_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_onboarding_updated_at
  BEFORE UPDATE ON onboarding_state
  FOR EACH ROW
  EXECUTE FUNCTION update_onboarding_updated_at();

-- Auto-create onboarding state on user signup
CREATE OR REPLACE FUNCTION create_onboarding_state_for_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO onboarding_state (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users insert
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_onboarding_state_for_user();

-- Comment for documentation
COMMENT ON TABLE onboarding_state IS 'Tracks user onboarding progress through AI Orchestra Gateway setup wizard';
