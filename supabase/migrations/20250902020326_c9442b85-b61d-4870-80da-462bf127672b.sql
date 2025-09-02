-- Add last_intention_set column to user_sessions table
ALTER TABLE public.user_sessions 
ADD COLUMN last_intention_set TIMESTAMP WITH TIME ZONE;