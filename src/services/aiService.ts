import { supabase } from '@/integrations/supabase/client';

export class InnerAllyAI {
  
  static async generateAffirmation(userMood: string, focusAreas: string, innerCriticName = "inner critic") {
    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          type: 'affirmation',
          userMood,
          focusAreas,
          innerCriticName
        }
      });

      if (error) throw error;
      return data;
      
    } catch (error) {
      console.error('OpenAI API Error:', error);
      // Mental health safety fallback
      return {
        affirmation: "You are worthy of love and support. Take one breath at a time.",
        mood_impact: 7,
        include_crisis_resources: false,
        fallback: true
      };
    }
  }

  static async analyzeJournalEntry(journalText: string) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          type: 'journal',
          journalText
        }
      });

      if (error) throw error;
      return data;
      
    } catch (error) {
      console.error('Journal analysis error:', error);
      return {
        mood: "neutral",
        themes: ["reflection"],
        encouragement: "Thank you for sharing your thoughts. Your feelings are valid.",
        suggested_focus_areas: ["self-compassion"]
      };
    }
  }

  static async generateHealingFocus(currentChallenges: string) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          type: 'healing_focus',
          currentChallenges
        }
      });

      if (error) throw error;
      return data;
      
    } catch (error) {
      console.error('Focus generation error:', error);
      return {
        focus_areas: [
          { name: "Self-Compassion", description: "Being kind to yourself during difficult times" },
          { name: "Mindful Breathing", description: "Using breath awareness to stay present" },
          { name: "Positive Self-Talk", description: "Replacing criticism with encouragement" }
        ]
      };
    }
  }
}