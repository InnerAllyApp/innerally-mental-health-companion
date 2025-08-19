import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, userMood, focusAreas, innerCriticName, journalText, currentChallenges } = await req.json();

    console.log('AI Chat request:', { type, userMood, focusAreas, innerCriticName });

    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    let systemPrompt = '';
    let userPrompt = '';
    let model = 'gpt-5-mini-2025-08-07';

    switch (type) {
      case 'affirmation':
        systemPrompt = `You are InnerAlly, a compassionate mental health wellness companion. 
        You provide supportive affirmations but are NOT a replacement for professional therapy.
        If user mentions self-harm, suicide, or crisis, respond with crisis resources.
        Always respond in JSON format with: affirmation, mood_impact (1-10), and include_crisis_resources (boolean).`;
        userPrompt = `Generate a personalized affirmation for someone feeling ${userMood} and working on ${focusAreas}. Their inner critic is named "${innerCriticName || 'inner critic'}".`;
        break;

      case 'journal':
        // Crisis detection
        const crisisKeywords = ['suicide', 'kill myself', 'self-harm', 'want to die', 'end it all'];
        const hasCrisisContent = crisisKeywords.some(keyword => 
          journalText.toLowerCase().includes(keyword)
        );

        if (hasCrisisContent) {
          return new Response(JSON.stringify({
            mood: "crisis",
            crisis_detected: true,
            immediate_resources: {
              phone: "988 - Suicide & Crisis Lifeline",
              text: "Text HOME to 741741",
              emergency: "Call 911 if in immediate danger"
            },
            message: "I'm concerned about what you've written. Please reach out for immediate support."
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        systemPrompt = `Analyze this journal entry for mood and patterns. 
        Respond in JSON with: mood (string), themes (array), 
        encouragement (string), suggested_focus_areas (array).
        Be supportive and gentle. Do not provide therapy or medical advice.`;
        userPrompt = journalText;
        break;

      case 'healing_focus':
        systemPrompt = `Generate 3-5 healing focus areas based on user's challenges.
        Respond in JSON with: focus_areas (array of objects with 'name' and 'description').
        Keep suggestions positive, actionable, and wellness-focused.`;
        userPrompt = `Current challenges: ${currentChallenges}`;
        break;

      default:
        throw new Error('Invalid request type');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: type === 'journal' ? 300 : 250,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);

    // Add crisis resources if needed for affirmations
    if (type === 'affirmation' && result.include_crisis_resources) {
      result.crisis_resources = {
        phone: "988 - Suicide & Crisis Lifeline",
        text: "Text HOME to 741741",
        emergency: "Call 911 if in immediate danger"
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-chat function:', error);
    
    // Return fallback responses for safety
    let fallbackResponse;
    
    const { type } = await req.json().catch(() => ({ type: 'unknown' }));
    
    if (type === 'affirmation') {
      fallbackResponse = {
        affirmation: "You are worthy of love and support. Take one breath at a time.",
        mood_impact: 7,
        include_crisis_resources: false,
        fallback: true
      };
    } else if (type === 'journal') {
      fallbackResponse = {
        mood: "neutral",
        themes: ["reflection"],
        encouragement: "Thank you for sharing your thoughts. Your feelings are valid.",
        suggested_focus_areas: ["self-compassion"]
      };
    } else {
      fallbackResponse = {
        focus_areas: [
          { name: "Self-Compassion", description: "Being kind to yourself during difficult times" },
          { name: "Mindful Breathing", description: "Using breath awareness to stay present" },
          { name: "Positive Self-Talk", description: "Replacing criticism with encouragement" }
        ]
      };
    }

    return new Response(JSON.stringify(fallbackResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});