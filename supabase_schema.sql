-- SQL Schema Migration for practice_attempts table
-- Execute this script in your Supabase SQL Editor (https://supabase.com) to support step 4 progression.

CREATE TABLE IF NOT EXISTS practice_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  node_id UUID REFERENCES roadmap_nodes(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  selected_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE practice_attempts ENABLE ROW LEVEL SECURITY;

-- Enable INSERT policy for Authenticated Users
DROP POLICY IF EXISTS "Users can insert their own practice attempts" ON practice_attempts;
CREATE POLICY "Users can insert their own practice attempts" 
ON practice_attempts FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Enable SELECT policy for Authenticated Users
DROP POLICY IF EXISTS "Users can select their own practice attempts" ON practice_attempts;
CREATE POLICY "Users can select their own practice attempts" 
ON practice_attempts FOR SELECT 
USING (auth.uid() = user_id);

-- Verify table creation
SELECT * FROM practice_attempts LIMIT 1;
