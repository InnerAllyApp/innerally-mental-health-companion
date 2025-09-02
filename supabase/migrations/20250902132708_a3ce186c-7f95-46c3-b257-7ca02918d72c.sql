-- Create grounding_sessions table for storing 5-4-3-2-1 responses
CREATE TABLE public.grounding_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + '1 day'::interval),
  
  -- 5 things you see
  see_responses text[],
  
  -- 4 things you hear  
  hear_responses text[],
  
  -- 3 things you touch + sensations
  touch_responses text[],
  touch_sensations jsonb,
  strongest_sensation text,
  
  -- 2 things you smell
  smell_responses text[],
  
  -- 1 thing you taste
  taste_responses text[],
  
  -- Overall completion status
  completed_at timestamp with time zone,
  session_notes text
);

-- Enable RLS
ALTER TABLE public.grounding_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for grounding_sessions
CREATE POLICY "Users can view their own grounding sessions" 
ON public.grounding_sessions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own grounding sessions" 
ON public.grounding_sessions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own grounding sessions" 
ON public.grounding_sessions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own grounding sessions" 
ON public.grounding_sessions 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to cleanup expired grounding sessions
CREATE OR REPLACE FUNCTION public.cleanup_expired_grounding_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  DELETE FROM public.grounding_sessions 
  WHERE expires_at < now();
END;
$function$;

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_grounding_sessions_updated_at
BEFORE UPDATE ON public.grounding_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();