import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';

export interface UserSessionRow {
  id: string;
  user_id: string;
  last_login: string;
  last_mood_checkin: string | null;
  last_intention_set: string | null;
  login_count: number;
}

const HOURS_24 = 24 * 60 * 60 * 1000;

export const useUserSession = (user: User | null) => {
  const [sessionRow, setSessionRow] = useState<UserSessionRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSession = useCallback(async () => {
    if (!user) return null;
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', user.id)
      .single();
    if (error && error.code !== 'PGRST116') {
      setError(error.message);
      setLoading(false);
      return null;
    }
    setSessionRow((data as any) ?? null);
    setLoading(false);
    return (data as any) ?? null;
  }, [user]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const isWithin24Hours = !!sessionRow && (Date.now() - new Date(sessionRow.last_login).getTime()) < HOURS_24;

  const updateLastMoodCheckIn = useCallback(async () => {
    if (!user) return;
    await supabase
      .from('user_sessions')
      .update({ last_mood_checkin: new Date().toISOString() })
      .eq('user_id', user.id);
    fetchSession();
  }, [user, fetchSession]);

  const updateLastIntentionSet = useCallback(async () => {
    if (!user) return;
    await supabase
      .from('user_sessions')
      .update({ last_intention_set: new Date().toISOString() })
      .eq('user_id', user.id);
    fetchSession();
  }, [user, fetchSession]);

  return { sessionRow, isWithin24Hours, loading, error, fetchSession, updateLastMoodCheckIn, updateLastIntentionSet };
};

export const ensureUserSessionOnLogin = async (userId: string) => {
  // Fetch existing row
  const { data, error } = await supabase
    .from('user_sessions')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  let shouldPromptCheckIn = true;

  if (error) {
    // proceed to insert row anyway
    console.warn('user_sessions fetch error', error.message);
  }

  if (data) {
    const lastLoginTs = new Date((data as any).last_login).getTime();
    const lastMoodTs = (data as any).last_mood_checkin ? new Date((data as any).last_mood_checkin).getTime() : 0;
    const now = Date.now();
    shouldPromptCheckIn = (now - Math.max(lastLoginTs, lastMoodTs)) >= HOURS_24;

    await supabase
      .from('user_sessions')
      .update({ last_login: new Date().toISOString(), login_count: (data as any).login_count + 1 })
      .eq('user_id', userId);
  } else {
    // First time entry
    await supabase
      .from('user_sessions')
      .insert({ user_id: userId });
    shouldPromptCheckIn = true;
  }

  return shouldPromptCheckIn;
};
