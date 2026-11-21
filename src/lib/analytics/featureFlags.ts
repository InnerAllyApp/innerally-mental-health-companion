import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { track } from './track';

interface FeatureFlag {
  key: string;
  enabled: boolean;
  rollout_percentage: number;
  target_filter: Record<string, unknown>;
}

const CACHE_KEY = 'innerally_flags';
const CACHE_TTL_MS = 5 * 60 * 1000;

let memCache: { flags: FeatureFlag[]; loadedAt: number } | null = null;
const evaluatedThisSession = new Set<string>();

// djb2-based bucket — deterministic, fast, no cryptography needed for flag bucketing
function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}

async function loadFlags(): Promise<FeatureFlag[]> {
  const now = Date.now();
  if (memCache && now - memCache.loadedAt < CACHE_TTL_MS) return memCache.flags;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as typeof memCache;
      if (stored && now - stored.loadedAt < CACHE_TTL_MS) {
        memCache = stored;
        return stored.flags;
      }
    }
  } catch { /* ignored */ }
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('feature_flags' as any) as any).select('*');
    const flags = (data ?? []) as FeatureFlag[];
    memCache = { flags, loadedAt: now };
    localStorage.setItem(CACHE_KEY, JSON.stringify(memCache));
    return flags;
  } catch {
    return memCache?.flags ?? [];
  }
}

export function isEnabled(key: string, userIdHash?: string): boolean {
  const flags = memCache?.flags ?? [];
  const flag = flags.find(f => f.key === key);
  if (!flag || !flag.enabled) return false;
  if (flag.rollout_percentage >= 100) return true;
  if (flag.rollout_percentage <= 0) return false;
  const id = userIdHash ?? '';
  const bucket = djb2(key + ':' + id) % 100;
  return bucket < flag.rollout_percentage;
}

export function useFeatureFlag(key: string, userIdHash?: string): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    loadFlags().then(() => {
      const result = isEnabled(key, userIdHash);
      setEnabled(result);
      if (!evaluatedThisSession.has(key)) {
        evaluatedThisSession.add(key);
        track('feature_flag_evaluated', { flag_key: key, enabled: result });
      }
    });
  }, [key, userIdHash]);

  return enabled;
}
