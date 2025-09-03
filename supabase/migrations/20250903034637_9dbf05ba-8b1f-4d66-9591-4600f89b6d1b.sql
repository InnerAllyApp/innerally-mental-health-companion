-- Update data retention policies to 1 year for all user-generated content

-- Update grounding_sessions to 1 year retention
ALTER TABLE public.grounding_sessions 
ALTER COLUMN expires_at SET DEFAULT (now() + '1 year'::interval);

-- Update anger_processing_responses to 1 year retention  
ALTER TABLE public.anger_processing_responses 
ALTER COLUMN expires_at SET DEFAULT (now() + '1 year'::interval);

-- Update voice_memo_grounding_sessions to 1 year retention for kept recordings
ALTER TABLE public.voice_memo_grounding_sessions 
ALTER COLUMN auto_delete_at SET DEFAULT (now() + '1 year'::interval);

-- Update voice_memo_sessions to 1 year retention for kept recordings
ALTER TABLE public.voice_memo_sessions 
ALTER COLUMN auto_delete_at SET DEFAULT (now() + '1 year'::interval);

-- Create self_worth_sessions table with 1 year retention
CREATE TABLE public.self_worth_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_data JSONB,
  completed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + '1 year'::interval),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on self_worth_sessions
ALTER TABLE public.self_worth_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for self_worth_sessions
CREATE POLICY "Users can manage their own self worth sessions" 
ON public.self_worth_sessions 
FOR ALL 
USING (auth.uid() = user_id);

-- Add cleanup function for self_worth_sessions
CREATE OR REPLACE FUNCTION public.cleanup_expired_self_worth_sessions()
RETURNS VOID AS $$
BEGIN
  DELETE FROM public.self_worth_sessions 
  WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add cleanup function for old self_worth_sessions (1 year+)
CREATE OR REPLACE FUNCTION public.cleanup_old_self_worth_sessions()
RETURNS VOID AS $$
BEGIN
  DELETE FROM public.self_worth_sessions 
  WHERE created_at < (now() - interval '1 year');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add updated_at trigger for self_worth_sessions
CREATE TRIGGER update_self_worth_sessions_updated_at
BEFORE UPDATE ON public.self_worth_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();