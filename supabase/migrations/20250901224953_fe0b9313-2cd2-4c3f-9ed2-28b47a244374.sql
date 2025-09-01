-- Create storage bucket for temporary voice memos
INSERT INTO storage.buckets (id, name, public) VALUES ('voice-memos', 'voice-memos', false);

-- Create RLS policies for voice memos
CREATE POLICY "Users can upload their own voice memos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'voice-memos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own voice memos" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'voice-memos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own voice memos" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'voice-memos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create a table to track voice memo metadata and deletion preferences
CREATE TABLE public.voice_memo_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  file_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  auto_delete_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '5 minutes'),
  keep_recording BOOLEAN DEFAULT NULL,
  practice_type TEXT DEFAULT '5-4-3-2-1',
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on voice_memo_sessions
ALTER TABLE public.voice_memo_sessions ENABLE ROW LEVEL SECURITY;

-- RLS policies for voice_memo_sessions
CREATE POLICY "Users can manage their own voice memo sessions" 
ON public.voice_memo_sessions 
FOR ALL 
USING (auth.uid() = user_id);

-- Function to auto-delete expired voice memos
CREATE OR REPLACE FUNCTION public.cleanup_expired_voice_memos()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  expired_session RECORD;
BEGIN
  -- Find expired sessions that should be auto-deleted
  FOR expired_session IN 
    SELECT id, file_path 
    FROM public.voice_memo_sessions 
    WHERE auto_delete_at < now() 
    AND (keep_recording IS NULL OR keep_recording = false)
  LOOP
    -- Delete the file from storage
    PERFORM storage.delete_object('voice-memos', expired_session.file_path);
    
    -- Delete the session record
    DELETE FROM public.voice_memo_sessions WHERE id = expired_session.id;
  END LOOP;
END;
$$;

-- Create a trigger to update timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;