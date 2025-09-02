-- Update data retention policies for grounding sessions and voice memos to 1 year
-- Add triggers for user notification before deletion

-- Update grounding_sessions to use 1 year retention
ALTER TABLE grounding_sessions 
DROP COLUMN IF EXISTS expires_at,
ADD COLUMN expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '1 year');

-- Update voice_memo_grounding_sessions for 1 year retention when kept
ALTER TABLE voice_memo_grounding_sessions 
DROP COLUMN IF EXISTS auto_delete_at,
ADD COLUMN auto_delete_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '5 minutes'),
ADD COLUMN notification_sent BOOLEAN DEFAULT FALSE;

-- Update voice_memo_sessions for 1 year retention when kept
ALTER TABLE voice_memo_sessions 
DROP COLUMN IF EXISTS auto_delete_at,
ADD COLUMN auto_delete_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '5 minutes'),
ADD COLUMN notification_sent BOOLEAN DEFAULT FALSE;

-- Update anger_processing_responses for 1 year retention
ALTER TABLE anger_processing_responses 
DROP COLUMN IF EXISTS expires_at,
ADD COLUMN expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '1 year'),
DROP COLUMN IF EXISTS auto_delete_at,
ADD COLUMN auto_delete_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '5 minutes'),
ADD COLUMN notification_sent BOOLEAN DEFAULT FALSE;

-- Function to update retention when user chooses to keep recordings
CREATE OR REPLACE FUNCTION update_recording_retention()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.keep_recording = TRUE AND OLD.keep_recording IS DISTINCT FROM TRUE THEN
    NEW.auto_delete_at = now() + INTERVAL '1 year';
    NEW.notification_sent = FALSE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for retention updates
DROP TRIGGER IF EXISTS trigger_update_voice_memo_retention ON voice_memo_grounding_sessions;
CREATE TRIGGER trigger_update_voice_memo_retention
  BEFORE UPDATE ON voice_memo_grounding_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_recording_retention();

DROP TRIGGER IF EXISTS trigger_update_voice_session_retention ON voice_memo_sessions;  
CREATE TRIGGER trigger_update_voice_session_retention
  BEFORE UPDATE ON voice_memo_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_recording_retention();

DROP TRIGGER IF EXISTS trigger_update_anger_retention ON anger_processing_responses;
CREATE TRIGGER trigger_update_anger_retention
  BEFORE UPDATE ON anger_processing_responses
  FOR EACH ROW
  EXECUTE FUNCTION update_recording_retention();