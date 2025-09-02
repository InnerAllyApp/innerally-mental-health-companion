import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';

export interface Intention {
  id: string;
  user_id: string;
  content: string;
  timeframe: string;
  created_at: string;
  updated_at: string;
}

const HOURS_24 = 24 * 60 * 60 * 1000;

export const useIntentions = (user: User | null) => {
  const [latestIntention, setLatestIntention] = useState<Intention | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLatestIntention = useCallback(async () => {
    if (!user) return null;
    setLoading(true);
    setError(null);
    
    const { data, error } = await supabase
      .from('intentions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      setError(error.message);
      setLoading(false);
      return null;
    }

    setLatestIntention(data);
    setLoading(false);
    return data;
  }, [user]);

  useEffect(() => {
    fetchLatestIntention();
  }, [fetchLatestIntention]);

  const canCreateNewIntention = useCallback(() => {
    if (!latestIntention) return true;
    const lastIntentionTime = new Date(latestIntention.created_at).getTime();
    return (Date.now() - lastIntentionTime) >= HOURS_24;
  }, [latestIntention]);

  const createIntention = useCallback(async (content: string, timeframe: string = '24_hours') => {
    if (!user) return null;
    
    const { data, error } = await supabase
      .from('intentions')
      .insert({
        user_id: user.id,
        content,
        timeframe
      })
      .select()
      .single();

    if (error) {
      setError(error.message);
      return null;
    }

    setLatestIntention(data);
    return data;
  }, [user]);

  return {
    latestIntention,
    loading,
    error,
    canCreateNewIntention: canCreateNewIntention(),
    createIntention,
    refetch: fetchLatestIntention
  };
};