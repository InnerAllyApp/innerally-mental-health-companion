import { useState, useCallback } from 'react';
import { InnerAllyAI } from '@/services/aiService';

export const useInnerAllyAI = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateAffirmation = useCallback(async (userMood: string, focusAreas: string, innerCriticName?: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InnerAllyAI.generateAffirmation(userMood, focusAreas, innerCriticName);
      setIsLoading(false);
      return result;
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  }, []);

  const analyzeJournal = useCallback(async (journalText: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InnerAllyAI.analyzeJournalEntry(journalText);
      setIsLoading(false);
      return result;
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  }, []);

  const generateHealingFocus = useCallback(async (currentChallenges: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InnerAllyAI.generateHealingFocus(currentChallenges);
      setIsLoading(false);
      return result;
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  }, []);

  return {
    generateAffirmation,
    analyzeJournal,
    generateHealingFocus,
    isLoading,
    error
  };
};