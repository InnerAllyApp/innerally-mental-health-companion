-- Create voice memo sessions table for grounding responses
CREATE TABLE public.voice_memo_grounding_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  grounding_session_id UUID,
  file_path TEXT NOT NULL,
  step_type TEXT NOT NULL, -- 'see', 'hear', 'touch', 'smell', 'taste'
  keep_recording BOOLEAN DEFAULT NULL,
  auto_delete_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '5 minutes'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

-- Create accomplishments table for self-worth segment
CREATE TABLE public.accomplishments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '24 hours')
);

-- Enable RLS
ALTER TABLE public.voice_memo_grounding_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accomplishments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for voice memo grounding sessions
CREATE POLICY "Users can manage their own voice memo grounding sessions"
ON public.voice_memo_grounding_sessions
FOR ALL
USING (auth.uid() = user_id);

-- Create RLS policies for accomplishments
CREATE POLICY "Users can create their own accomplishments"
ON public.accomplishments
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own accomplishments"
ON public.accomplishments
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own accomplishments"
ON public.accomplishments
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own accomplishments"
ON public.accomplishments
FOR DELETE
USING (auth.uid() = user_id);

-- Create function to cleanup expired voice memo grounding sessions
CREATE OR REPLACE FUNCTION public.cleanup_expired_voice_memo_grounding_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  expired_session RECORD;
BEGIN
  -- Find expired sessions that should be auto-deleted
  FOR expired_session IN 
    SELECT id, file_path 
    FROM public.voice_memo_grounding_sessions 
    WHERE auto_delete_at < now() 
    AND (keep_recording IS NULL OR keep_recording = false)
  LOOP
    -- Delete the file from storage if it exists
    PERFORM storage.delete_object('voice-memos', expired_session.file_path);
    
    -- Delete the session record
    DELETE FROM public.voice_memo_grounding_sessions WHERE id = expired_session.id;
  END LOOP;
END;
$function$;

-- Create function to cleanup expired accomplishments
CREATE OR REPLACE FUNCTION public.cleanup_expired_accomplishments()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  DELETE FROM public.accomplishments 
  WHERE expires_at < now();
END;
$function$;

-- Create function to cleanup old grounding sessions (1 year)
CREATE OR REPLACE FUNCTION public.cleanup_old_grounding_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  DELETE FROM public.grounding_sessions 
  WHERE created_at < (now() - interval '1 year');
END;
$function$;

-- Create function to cleanup old accomplishments (1 year)
CREATE OR REPLACE FUNCTION public.cleanup_old_accomplishments()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  DELETE FROM public.accomplishments 
  WHERE created_at < (now() - interval '1 year');
END;
$function$;