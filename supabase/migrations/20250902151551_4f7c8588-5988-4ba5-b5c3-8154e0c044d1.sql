-- Create table for anger processing responses
CREATE TABLE public.anger_processing_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID,
  what_happened TEXT,
  emotions JSONB, -- Store up to 3 emotions with ratings
  perspective_shift TEXT,
  aligned_action TEXT,
  voice_recording_path TEXT,
  keep_recording BOOLEAN DEFAULT NULL,
  auto_delete_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '5 minutes'),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '24 hours'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.anger_processing_responses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage their own anger processing responses" 
ON public.anger_processing_responses 
FOR ALL 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_anger_processing_responses_updated_at
BEFORE UPDATE ON public.anger_processing_responses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create cleanup function for expired anger processing responses
CREATE OR REPLACE FUNCTION public.cleanup_expired_anger_responses()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  expired_response RECORD;
BEGIN
  -- Find expired responses that should be auto-deleted
  FOR expired_response IN 
    SELECT id, voice_recording_path 
    FROM public.anger_processing_responses 
    WHERE (auto_delete_at < now() AND (keep_recording IS NULL OR keep_recording = false))
    OR expires_at < now()
  LOOP
    -- Delete the voice recording file from storage if it exists
    IF expired_response.voice_recording_path IS NOT NULL THEN
      PERFORM storage.delete_object('voice-memos', expired_response.voice_recording_path);
    END IF;
    
    -- Delete the response record
    DELETE FROM public.anger_processing_responses WHERE id = expired_response.id;
  END LOOP;
END;
$function$;

-- Create cleanup function for old responses (1 year)
CREATE OR REPLACE FUNCTION public.cleanup_old_anger_responses()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  DELETE FROM public.anger_processing_responses 
  WHERE created_at < (now() - interval '1 year');
END;
$function$;