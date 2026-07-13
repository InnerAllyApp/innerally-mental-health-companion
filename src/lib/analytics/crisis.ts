import { supabase } from '@/integrations/supabase/client';
import { assertNoUserIdHash } from './privacy';

const APP_VERSION = (import.meta as Record<string, unknown> & { env?: Record<string, string> }).env?.VITE_APP_VERSION ?? '1.0.0';

export type CrisisResource = '988' | 'crisis_text_line';

// Crisis events are intentionally isolated: no user_id, no user_id_hash, no session_id.
// This is a deliberate privacy decision per docs/prd-additions.md section A.7.
// Do not add identity fields here under any circumstances.
export async function trackCrisis(resource: CrisisResource): Promise<void> {
  const payload = {
    resource,
    app_version: APP_VERSION,
    occurred_at: new Date().toISOString(),
  };
  // Runtime assertion — ensures no identity fields slip in via future refactors
  assertNoUserIdHash(payload as Record<string, unknown>);
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('crisis_events' as any) as any).insert(payload);
  } catch (err) {
    console.warn('[analytics] crisis event failed to log:', err);
  }
}
