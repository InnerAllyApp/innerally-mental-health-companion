-- Fix function search path security issue
CREATE OR REPLACE FUNCTION update_recording_retention()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.keep_recording = TRUE AND OLD.keep_recording IS DISTINCT FROM TRUE THEN
    NEW.auto_delete_at = now() + INTERVAL '1 year';
    NEW.notification_sent = FALSE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql 
SET search_path = public;