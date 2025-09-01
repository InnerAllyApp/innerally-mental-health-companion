import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { sessionId, keepRecording } = await req.json();

    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    // Update the voice memo session with user's choice
    const { data: session, error: updateError } = await supabaseClient
      .from('voice_memo_sessions')
      .update({ 
        keep_recording: keepRecording,
        completed_at: new Date().toISOString()
      })
      .eq('id', sessionId)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    // If user chose not to keep recording, delete it immediately
    if (!keepRecording && session) {
      const { error: deleteError } = await supabaseClient.storage
        .from('voice-memos')
        .remove([session.file_path]);

      if (deleteError) {
        console.error('Error deleting file:', deleteError);
        // Don't throw here, as the user choice has been recorded
      }

      // Delete the session record
      await supabaseClient
        .from('voice_memo_sessions')
        .delete()
        .eq('id', sessionId);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: keepRecording ? 'Recording saved' : 'Recording deleted',
        kept: keepRecording
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error processing voice memo choice:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
