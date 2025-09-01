-- Fix search path for security definer functions
CREATE OR REPLACE FUNCTION public.cleanup_expired_voice_memos()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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