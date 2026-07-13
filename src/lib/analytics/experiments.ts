import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { track } from './track';

interface Experiment {
  key: string;
  variants: string[];
  allocation: Record<string, number>;
  status: string;
}

// djb2 — same hash family as featureFlags.ts for consistency
function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function computeVariant(experiment: Experiment, userIdHash: string): string {
  const bucket = djb2(userIdHash + ':' + experiment.key) % 10000;
  const total = Object.values(experiment.allocation).reduce((a, b) => a + b, 0);
  let cumulative = 0;
  for (const [variant, pct] of Object.entries(experiment.allocation)) {
    cumulative += (pct / total) * 10000;
    if (bucket < cumulative) return variant;
  }
  return experiment.variants[0] ?? 'control';
}

const exposedThisSession = new Set<string>();

export async function getVariant(experimentKey: string, userIdHash: string): Promise<string | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('experiments' as any) as any)
      .select('*')
      .eq('key', experimentKey)
      .eq('status', 'running')
      .single();
    if (!data) return null;
    const variant = computeVariant(data as Experiment, userIdHash);
    // Record assignment (sticky across sessions)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('experiment_assignments' as any) as any).upsert(
      { user_id_hash: userIdHash, experiment_key: experimentKey, variant },
      { onConflict: 'user_id_hash,experiment_key' },
    );
    if (!exposedThisSession.has(experimentKey)) {
      exposedThisSession.add(experimentKey);
      track('experiment_exposure', { experiment_key: experimentKey, variant });
    }
    return variant;
  } catch {
    return null;
  }
}

export function useExperiment(
  experimentKey: string,
  userIdHash?: string,
): { variant: string | null; isLoading: boolean } {
  const [variant, setVariant] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userIdHash) { setIsLoading(false); return; }
    getVariant(experimentKey, userIdHash).then((v) => {
      setVariant(v);
      setIsLoading(false);
    });
  }, [experimentKey, userIdHash]);

  return { variant, isLoading };
}
