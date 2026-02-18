import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { BodyLocation, EnergyLevel, PathwayType } from '@/lib/pathwayAlgorithm';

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
  logEvent: (eventName: string, properties?: Record<string, any>) => Promise<void>;
  resetSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<SessionState>(initialState);
  const { user } = useAuth();
  const sessionRef = useRef(session);
  sessionRef.current = session;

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
        .from('sessions' as any)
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
      const sessionId = (data as any).id;

      setSession(prev => ({
        ...prev,
        sessionId,
        pathwayType: pathway,
        anchorMethod,
        engageActivity,
        startedAt: Date.now(),
      }));

      return sessionId;
    } catch (err) {
      console.error('Failed to start session:', err);
      // Fallback: continue without persistence
      const fallbackId = crypto.randomUUID();
      setSession(prev => ({
        ...prev,
        sessionId: fallbackId,
        pathwayType: pathway,
        anchorMethod,
        engageActivity,
        startedAt: Date.now(),
      }));
      return fallbackId;
    }
  }, [user]);

  const addEngageChoice = useCallback((choice: EngageChoice) => {
    setSession(prev => {
      const updated = [...prev.engageChoices, choice];
      // Fire and forget DB update
      if (prev.sessionId && user) {
        supabase
          .from('sessions' as any)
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
          .from('sessions' as any)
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
          .from('sessions' as any)
          .update({ abandoned: true })
          .eq('id', current.sessionId);
        
        await supabase
          .from('events' as any)
          .insert({
            user_id: user.id,
            session_id: current.sessionId,
            event_name: 'pathway_abandoned',
            event_properties: { reason },
          });
      } catch (err) {
        console.error('Failed to abandon session:', err);
      }
    }
  }, [user]);

  const logEvent = useCallback(async (eventName: string, properties: Record<string, any> = {}) => {
    if (!user) return;
    try {
      await supabase
        .from('events' as any)
        .insert({
          user_id: user.id,
          session_id: sessionRef.current.sessionId,
          event_name: eventName,
          event_properties: properties,
        });
    } catch (err) {
      console.error('Event logging failed:', err);
      // Don't block user flow on analytics failure
    }
  }, [user]);

  const resetSession = useCallback(() => {
    setSession(initialState);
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
