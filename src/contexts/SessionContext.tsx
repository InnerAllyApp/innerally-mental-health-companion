import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { BodyLocation, EnergyLevel, PathwayType } from '@/lib/pathwayAlgorithm';
import {
  setCurrentSessionId,
  setCurrentUserIdHash,
  trackImmediate,
  installFlushHandlers,
} from '@/lib/analytics/track';
import { hashUserId, clearIdentity } from '@/lib/analytics/identity';

interface EngageChoice {
  minute: number;
  prompt: string;
  choice: string;
}

interface SessionState {
  sessionId: string | null;
  bodyLocation: BodyLocation | null;
  energyLevel: EnergyLevel | null;
  pathwayType: PathwayType | null;
  anchorMethod: string | null;
  engageActivity: string | null;
  engageChoices: EngageChoice[];
  outcomeRating: number | null;
  outcomeWord: string | null;
  startedAt: number | null;
}

const initialState: SessionState = {
  sessionId: null,
  bodyLocation: null,
  energyLevel: null,
  pathwayType: null,
  anchorMethod: null,
  engageActivity: null,
  engageChoices: [],
  outcomeRating: null,
  outcomeWord: null,
  startedAt: null,
};

interface SessionContextType {
  session: SessionState;
  setBodyLocation: (loc: BodyLocation) => void;
  setEnergyLevel: (level: EnergyLevel) => void;
  startSession: (pathway: PathwayType, anchorMethod: string, engageActivity: string) => Promise<string | null>;
  addEngageChoice: (choice: EngageChoice) => void;
  completeSession: (rating: number, word?: string) => Promise<void>;
  abandonSession: (reason: string) => Promise<void>;
  logEvent: (eventName: string, properties?: Record<string, unknown>) => Promise<void>;
  resetSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<SessionState>(initialState);
  const { user } = useAuth();
  const sessionRef = useRef(session);
  sessionRef.current = session;

  // Install flush handlers once on mount (retry queued events, flush on page hide/unload)
  useEffect(() => {
    installFlushHandlers();
  }, []);

  // Hash the user ID whenever auth state changes and push to the analytics module
  useEffect(() => {
    if (user) {
      hashUserId(user.id).then(hash => setCurrentUserIdHash(hash));
    } else {
      setCurrentUserIdHash(null);
      clearIdentity();
    }
  }, [user]);

  const setBodyLocation = useCallback((loc: BodyLocation) => {
    setSession(prev => ({ ...prev, bodyLocation: loc }));
  }, []);

  const setEnergyLevel = useCallback((level: EnergyLevel) => {
    setSession(prev => ({ ...prev, energyLevel: level }));
  }, []);

  const startSession = useCallback(async (
    pathway: PathwayType,
    anchorMethod: string,
    engageActivity: string
  ): Promise<string | null> => {
    if (!user) return null;
    const current = sessionRef.current;

    try {
      const { data, error } = await supabase
        .from('sessions' as any) // eslint-disable-line @typescript-eslint/no-explicit-any
        .insert({
          user_id: user.id,
          body_location: current.bodyLocation,
          energy_level: current.energyLevel,
          pathway_type: pathway,
          anchor_method: anchorMethod,
          engage_activity: engageActivity,
        })
        .select('id')
        .single();

      if (error) throw error;
      const sessionId = (data as any).id; // eslint-disable-line @typescript-eslint/no-explicit-any

      setSession(prev => ({
        ...prev,
        sessionId,
        pathwayType: pathway,
        anchorMethod,
        engageActivity,
        startedAt: Date.now(),
      }));
      setCurrentSessionId(sessionId);
      return sessionId;
    } catch (err) {
      console.error('Failed to start session:', err);
      const fallbackId = crypto.randomUUID();
      setSession(prev => ({
        ...prev,
        sessionId: fallbackId,
        pathwayType: pathway,
        anchorMethod,
        engageActivity,
        startedAt: Date.now(),
      }));
      setCurrentSessionId(fallbackId);
      return fallbackId;
    }
  }, [user]);

  const addEngageChoice = useCallback((choice: EngageChoice) => {
    setSession(prev => {
      const updated = [...prev.engageChoices, choice];
      if (prev.sessionId && user) {
        supabase
          .from('sessions' as any) // eslint-disable-line @typescript-eslint/no-explicit-any
          .update({ engage_choices: updated })
          .eq('id', prev.sessionId)
          .then(() => {});
      }
      return { ...prev, engageChoices: updated };
    });
  }, [user]);

  const completeSession = useCallback(async (rating: number, word?: string) => {
    const current = sessionRef.current;
    const durationSeconds = current.startedAt
      ? Math.round((Date.now() - current.startedAt) / 1000)
      : null;

    setSession(prev => ({ ...prev, outcomeRating: rating, outcomeWord: word ?? null }));

    if (current.sessionId && user) {
      try {
        await supabase
          .from('sessions' as any) // eslint-disable-line @typescript-eslint/no-explicit-any
          .update({
            outcome_rating: rating,
            outcome_word: word ?? null,
            completed_at: new Date().toISOString(),
            duration_seconds: durationSeconds,
          })
          .eq('id', current.sessionId);
      } catch (err) {
        console.error('Failed to complete session:', err);
      }
    }
  }, [user]);

  const abandonSession = useCallback(async (reason: string) => {
    const current = sessionRef.current;
    if (current.sessionId && user) {
      try {
        await supabase
          .from('sessions' as any) // eslint-disable-line @typescript-eslint/no-explicit-any
          .update({ abandoned: true })
          .eq('id', current.sessionId);

        await trackImmediate('pathway_abandoned', { reason: reason as 'try_different' | 'take_break' | 'navigation' | 'interruption' });
      } catch (err) {
        console.error('Failed to abandon session:', err);
      }
    }
  }, [user]);

  // logEvent kept for backward-compat with existing call sites.
  // New instrumentation should import track() directly from @/lib/analytics/track.
  const logEvent = useCallback(async (eventName: string, properties: Record<string, unknown> = {}) => {
    if (!user) return;
    try {
      await trackImmediate(eventName as Parameters<typeof trackImmediate>[0], properties as any); // eslint-disable-line @typescript-eslint/no-explicit-any
    } catch (err) {
      console.error('Event logging failed:', err);
    }
  }, [user]);

  const resetSession = useCallback(() => {
    setSession(initialState);
    setCurrentSessionId(null);
  }, []);

  return (
    <SessionContext.Provider value={{
      session,
      setBodyLocation,
      setEnergyLevel,
      startSession,
      addEngageChoice,
      completeSession,
      abandonSession,
      logEvent,
      resetSession,
    }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within SessionProvider');
  return context;
};
