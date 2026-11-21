# InnerAlly PRD Additions
**Prepared by:** Connor (Career Coach)  
**For:** Sophia N.  
**Date:** March 2026  

These three sections address gaps identified in the V1 Updated PRD review. They're written to match the technical depth and implementation-ready style of your existing document.

---

## Section A: Data Privacy Architecture

### A.1 Privacy Philosophy

InnerAlly collects sensitive emotional health data. Our privacy architecture follows three principles:

1. **Minimum viable data** — Collect only what's needed for core functionality
2. **User control** — Users can view, export, and delete their data at any time
3. **Transparency** — No data sharing without explicit consent; clear explanation of what we store and why

### A.2 Data Classification

| Data Type | Sensitivity | Retention | User Control |
|-----------|-------------|-----------|--------------|
| `body_location` | High | 12 months | Viewable, deletable |
| `energy_level` | High | 12 months | Viewable, deletable |
| `outcome_rating` | High | 12 months | Viewable, deletable |
| `outcome_word` | High | 12 months | Viewable, deletable |
| `engage_choices` | Medium | 12 months | Viewable, deletable |
| `session timestamps` | Low | 12 months | Viewable, deletable |
| `therapist_contact` | High | Until deleted | User-managed |
| `display_name` | Low | Until deleted | User-managed |

### A.3 Supabase Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only access their own profile
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

-- Sessions: Users can only access their own sessions
CREATE POLICY "Users can view own sessions" 
  ON sessions FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" 
  ON sessions FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" 
  ON sessions FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions" 
  ON sessions FOR DELETE 
  USING (auth.uid() = user_id);

-- Events: Users can only access their own events
CREATE POLICY "Users can view own events" 
  ON events FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own events" 
  ON events FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- No UPDATE or DELETE on events (immutable audit log)
```

### A.4 Automatic Data Retention (12-Month Auto-Delete)

```sql
-- Create function for automatic data cleanup
CREATE OR REPLACE FUNCTION cleanup_old_sessions()
RETURNS void AS $$
BEGIN
  -- Delete sessions older than 12 months
  DELETE FROM sessions 
  WHERE created_at < NOW() - INTERVAL '12 months';
  
  -- Delete orphaned events (sessions already deleted)
  DELETE FROM events 
  WHERE session_id NOT IN (SELECT id FROM sessions);
END;
$$ LANGUAGE plpgsql;

-- Schedule daily cleanup (requires pg_cron extension in Supabase)
SELECT cron.schedule(
  'cleanup-old-sessions',
  '0 3 * * *',  -- Run at 3 AM daily
  'SELECT cleanup_old_sessions();'
);
```

**User notification flow:**
1. **30 days before deletion:** Email notification listing sessions approaching 12-month mark
2. **7 days before deletion:** Reminder email with "Export my data" CTA
3. **Day of deletion:** Confirmation email that data was deleted

### A.5 User Data Controls

**Component:** `DataPrivacySettings.jsx`

**Features:**
1. **View my data** — Displays all sessions in readable format
2. **Export my data** — Downloads JSON file with all user data
3. **Delete all my data** — Removes all sessions, events, and profile (requires confirmation)
4. **Delete specific sessions** — Granular deletion by date range or individual session

**Export format:**
```json
{
  "exported_at": "2026-03-05T10:30:00Z",
  "user": {
    "display_name": "User's name",
    "created_at": "2025-08-15T..."
  },
  "sessions": [
    {
      "date": "2026-03-01",
      "body_location": "chest",
      "energy_level": "overwhelming",
      "pathway": "SOOTHE",
      "outcome_rating": 9,
      "outcome_word": "calm",
      "duration_minutes": 17
    }
  ],
  "summary": {
    "total_sessions": 42,
    "most_used_pathway": "SOOTHE",
    "average_outcome_rating": 8.2
  }
}
```

### A.6 Account Deletion Flow

When user requests account deletion:

1. **Immediate:** 
   - Profile marked as `pending_deletion`
   - User logged out
   - 7-day grace period begins

2. **During grace period:**
   - User can log back in to cancel deletion
   - No new sessions can be created
   - Data export still available

3. **After 7 days:**
   - All sessions deleted
   - All events deleted
   - Profile deleted
   - Auth account deleted via Supabase Admin API
   - Confirmation email sent

### A.7 Crisis Data Exception

**Important:** If a user accesses crisis resources (988, Crisis Text Line), we do NOT store:
- The fact that they viewed crisis resources
- Any data from that session beyond the pathway start

**Rationale:** Crisis moments are private. We don't want users to feel surveilled during vulnerable moments, and we don't want this data subpoenaed.

**Implementation:**
```javascript
// In SupportPath.jsx
const handleCrisisResourcesClick = async () => {
  // Mark session as abandoned WITHOUT logging crisis_resources_viewed
  await supabase
    .from('sessions')
    .update({ 
      abandoned: true,
      // Do NOT store abandonment reason
    })
    .eq('id', currentSession.id);
  
  // Open crisis resource (988 tel link)
  window.location.href = 'tel:988';
};
```

### A.8 Future Considerations (Phase 3+)

| Requirement | When Needed | Implementation |
|-------------|-------------|----------------|
| HIPAA compliance | B2B clinic partnerships | Migrate to HIPAA-compliant Supabase instance, implement BAA, add audit logging |
| Data encryption at rest | Enterprise sales | Supabase Enterprise tier with encryption keys |
| Therapist data sharing | Therapist dashboard feature | Explicit consent flow, separate `shared_sessions` table with therapist access |

---

## Section B: Error Handling Specifications

### B.1 Error Handling Philosophy

When users are dysregulated, errors feel catastrophic. Our error handling must:

1. **Never blame the user** — "Something went wrong" not "You did something wrong"
2. **Provide immediate next step** — Always offer a clear action
3. **Fail gracefully** — Partial functionality is better than complete failure
4. **Log silently** — Track errors for debugging without interrupting user flow

### B.2 Error Categories & Responses

#### Category 1: Voice Input Errors

**Trigger:** Web Speech API fails or returns no match

**Error states:**

| Error Type | User Message | System Action |
|------------|--------------|---------------|
| `no-speech` | "I didn't hear anything. Tap instead, or try speaking again." | Show tap fallback prominently |
| `audio-capture` | "Microphone access needed for voice input. Tap to continue without voice." | Hide voice button for session |
| `not-allowed` | "Voice input isn't available. No problem—just tap your selection." | Disable voice button permanently until permissions reset |
| `network` | "Voice input needs internet. Tap to continue." | Fallback to tap-only |
| `aborted` | (No message—user cancelled) | Return to listening state |
| Unrecognized phrase | "I heard '[transcript]' but couldn't match it. Try again or tap instead." | Offer retry + tap fallback |

**Implementation:**
```javascript
// In VoiceInputHandler.js
const MAX_VOICE_ATTEMPTS = 2;
let voiceAttempts = 0;

async function handleVoiceInput() {
  try {
    const result = await voiceHandler.listen(bodyLocationPhrases);
    if (result) {
      voiceAttempts = 0;
      return result;
    } else {
      voiceAttempts++;
      if (voiceAttempts >= MAX_VOICE_ATTEMPTS) {
        showMessage("Voice input isn't working well right now. Tap instead?");
        logEvent('voice_input_abandoned', { attempts: voiceAttempts });
        disableVoiceForSession();
      }
    }
  } catch (error) {
    handleVoiceError(error);
  }
}

function handleVoiceError(error) {
  const errorMessages = {
    'no-speech': "I didn't hear anything. Tap instead, or try speaking again.",
    'audio-capture': "Microphone access needed. Tap to continue without voice.",
    'not-allowed': "Voice input isn't available. No problem—just tap.",
    'network': "Voice input needs internet. Tap to continue.",
  };
  
  const message = errorMessages[error.error] || "Voice didn't work. Tap instead.";
  showMessage(message);
  logEvent('voice_input_error', { error_type: error.error });
}
```

#### Category 2: Audio Loading Errors

**Trigger:** Soundscape audio files fail to load

**Graceful degradation:**

| Failure Scope | User Experience | Fallback |
|---------------|-----------------|----------|
| Single layer fails (e.g., birds) | Continue without that layer | Log error, skip layer |
| Primary layer fails (e.g., rain) | "Audio is loading slowly..." | Retry 2x, then offer visual-only mode |
| All audio fails | "Sound isn't available right now. Continue with visuals?" | Visual-only pathway with extended timer |

**Implementation:**
```javascript
// In LayeredSoundscapeSoothe.jsx
const audioLayers = {
  rain: { url: '/audio/rain.mp3', required: true },
  thunder: { url: '/audio/thunder.mp3', required: false },
  wind: { url: '/audio/wind.mp3', required: false },
  birds: { url: '/audio/birds.mp3', required: false },
};

async function loadAudioLayer(layer) {
  const maxRetries = 2;
  let attempts = 0;
  
  while (attempts < maxRetries) {
    try {
      const audio = new Audio(audioLayers[layer].url);
      await audio.load();
      return audio;
    } catch (error) {
      attempts++;
      logEvent('audio_load_error', { layer, attempt: attempts });
    }
  }
  
  if (audioLayers[layer].required) {
    // Required layer failed - offer visual-only mode
    setShowVisualOnlyPrompt(true);
  }
  
  return null; // Skip this layer
}
```

**Visual-only mode:**
- All animations continue normally
- Timer extended by 20% (accounts for missing audio entrainment)
- Subtle text: "Visual experience mode"
- Track `visual_only_mode_activated` event

#### Category 3: Animation Loading Errors

**Trigger:** Lottie animation fails to load (especially Compassionate Presence)

**Fallback hierarchy:**
1. Retry Lottie load (2 attempts)
2. Fall back to static images with CSS transitions
3. Fall back to text-only guided visualization

**Implementation:**
```javascript
// In CompassionatePresenceVisualization.jsx
const [animationState, setAnimationState] = useState('loading');

async function loadAnimation() {
  try {
    const animation = await lottie.loadAnimation({
      container: containerRef.current,
      path: '/animations/compassionate-presence.json',
      renderer: 'svg',
    });
    setAnimationState('lottie');
  } catch (error) {
    logEvent('lottie_load_error', { animation: 'compassionate_presence' });
    setAnimationState('static-fallback');
  }
}

// Render based on state
{animationState === 'lottie' && <LottieContainer ref={containerRef} />}
{animationState === 'static-fallback' && <StaticImageSequence />}
{animationState === 'text-fallback' && <GuidedTextVisualization />}
```

#### Category 4: Database Errors

**Trigger:** Supabase operations fail (network, auth, RLS)

**Principle:** Never lose a completed session due to database error.

**Implementation:**
```javascript
// In sessionManager.js
async function saveSession(sessionData) {
  try {
    const { data, error } = await supabase
      .from('sessions')
      .upsert(sessionData);
    
    if (error) throw error;
    
    // Clear local backup on success
    localStorage.removeItem('pending_session');
    return data;
    
  } catch (error) {
    logEvent('database_save_error', { error: error.message });
    
    // Store locally as backup
    localStorage.setItem('pending_session', JSON.stringify({
      ...sessionData,
      _savedAt: new Date().toISOString(),
      _syncPending: true
    }));
    
    // Don't interrupt user - they completed their session
    // Sync will retry on next app open
    return sessionData;
  }
}

// On app initialization
async function syncPendingSessions() {
  const pending = localStorage.getItem('pending_session');
  if (pending) {
    try {
      await saveSession(JSON.parse(pending));
      localStorage.removeItem('pending_session');
    } catch (error) {
      // Will retry next time
    }
  }
}
```

#### Category 5: Session Interruption

**Trigger:** User closes app mid-pathway, loses connection, or phone locks

**Handling:**
```javascript
// Auto-save session state every 30 seconds during pathway
useEffect(() => {
  const interval = setInterval(() => {
    saveSessionState({
      ...currentSession,
      _checkpoint: currentStep,
      _checkpointTime: Date.now()
    });
  }, 30000);
  
  return () => clearInterval(interval);
}, [currentSession, currentStep]);

// On app reopen
function checkForInterruptedSession() {
  const saved = localStorage.getItem('session_checkpoint');
  if (saved) {
    const session = JSON.parse(saved);
    const minutesAgo = (Date.now() - session._checkpointTime) / 60000;
    
    if (minutesAgo < 30) {
      // Recent interruption - offer to resume
      showResumePrompt(session);
    } else {
      // Too old - mark as abandoned and start fresh
      markSessionAbandoned(session.id, 'interruption');
      localStorage.removeItem('session_checkpoint');
    }
  }
}
```

**Resume prompt:**
> "Looks like your last session was interrupted. Would you like to continue where you left off, or start fresh?"
> 
> [Continue] [Start Fresh]

### B.3 Error Event Tracking

```javascript
// All error events for analytics
const errorEvents = [
  'voice_input_error',
  'voice_input_abandoned',
  'audio_load_error',
  'visual_only_mode_activated',
  'lottie_load_error',
  'database_save_error',
  'session_interrupted',
  'session_resumed',
  'session_abandoned_after_interruption',
];

// Weekly error report query
const errorReport = await supabase
  .from('events')
  .select('event_name, count(*)')
  .in('event_name', errorEvents)
  .gte('created_at', oneWeekAgo)
  .group('event_name');
```

### B.4 User-Facing Error Messages

**Tone guide for errors:**

| Instead of... | Say... |
|---------------|--------|
| "Error loading audio" | "Sound is taking a moment. Visuals are ready—continue?" |
| "Network error" | "Connection dropped. Your progress is saved." |
| "Session save failed" | (Say nothing—save locally and retry silently) |
| "Invalid input" | "Let's try that again." |
| "Something went wrong" | "That didn't work. Here's what you can do:" |

---

## Section C: Continue to Reflect (Phase 1.5 Feature)

### C.1 Strategic Rationale

**Why promote this from Phase 2 to Phase 1.5:**

1. **Addresses customer interview signal** — Users gravitated toward soundscapes, suggesting the core value prop (emotional regulation) wasn't compelling enough. "Continue to Reflect" adds a second value prop: productive thinking after regulation.

2. **Differentiates from Calm/Headspace** — Meditation apps stop at "you're calm now." InnerAlly can own the "calm → capable" transition.

3. **Serves Adam (executive persona)** — Adam doesn't just want to feel calm before his high-stakes meeting. He wants to think clearly about the meeting. This feature directly addresses his unspoken need: "products that allow them to prepare or properly compartmentalize their emotions before high-stake meetings."

4. **Creates retention hook** — Users who use Reflect are more likely to return because they associate InnerAlly with problem-solving, not just coping.

**When to build:** After SOOTHE pathway is polished and demo-ready, before completing all 5 pathways.

### C.2 Feature Specification

#### Trigger Condition

**When:** After successful session completion (rating 8-10), on the Success Path screen

**How:** Optional prompt appears after identity reinforcement message

```
You created calm.

Now that you're regulated, would you like to think through 
something that's been on your mind?

[Yes, let's think]  [No, I'm done]
```

**If "No":** Normal session complete flow (existing behavior)

**If "Yes":** Transition to Reflect experience

### C.3 Reflect Experience Design

**Duration:** 5-10 minutes (user-controlled)

**Cognitive state:** User is calm but alert—optimal for second-order thinking

**Design principle:** Structured enough to guide, open enough to allow real thinking

#### Step 1: Name the Problem (1 minute)

**Screen:** Text input with voice option

**Prompt:**
> In one sentence, what's the situation you want to think through?
> 
> [Text input field]
> [🎤 Speak instead]

**Examples shown (subtle, below input):**
- "I need to have a difficult conversation with my manager"
- "I'm not sure if I should take this job offer"
- "I keep procrastinating on an important project"

**Data stored:** `reflect_problem_statement` (text, encrypted)

#### Step 2: What You've Tried (1-2 minutes)

**Prompt:**
> What have you already tried or considered?
> 
> [Text input field]

**Why this matters:** Prevents the AI or framework from suggesting things the user has already rejected. Also surfaces the user's existing thinking.

**Data stored:** `reflect_attempted_solutions` (text, encrypted)

#### Step 3: Second-Order Thinking (3-4 minutes)

**Framework:** Adapted from Chris Donnelly's second-order thinking methodology

**Screen sequence:**

**3a. First-order outcome**
> If you solved this, what would happen immediately?
> 
> [Text input]

**3b. Second-order outcome**
> And then what might happen after that?
> 
> [Text input]

**3c. Third-order outcome**
> And if that happened, what might follow?
> 
> [Text input]

**Visual:** Simple flowchart builds as user enters each response, showing the chain of consequences

```
[Problem] 
    ↓
[First outcome]
    ↓
[Second outcome]
    ↓
[Third outcome]
```

**Why three levels:** Research suggests second-order thinking (considering consequences of consequences) dramatically improves decision quality. Third-order catches edge cases without overwhelming.

#### Step 4: Insight Capture (1 minute)

**Prompt:**
> Looking at this chain, what stands out to you?
> 
> [Text input]

**Or, if user prefers:**
> [🎤 Think out loud] (voice memo, 60 seconds max)

#### Step 5: One Small Step (30 seconds)

**Prompt:**
> What's one small thing you could do in the next 24 hours?
> 
> [Text input]

**Why "small":** Reduces overwhelm, increases likelihood of action. Not "solve the problem" but "take one step."

#### Step 6: Closure

**Screen:**
> You just thought clearly about something that matters.
> 
> Your insight: "[User's insight from Step 4]"
> 
> Your next step: "[User's small step from Step 5]"
> 
> [Save to notes]  [Done - don't save]

**If "Save to notes":** Stores reflection in new `reflections` table (see schema below)

**If "Don't save":** Data not persisted (privacy-first—some thoughts shouldn't be stored)

### C.4 Technical Implementation

#### Database Schema Addition

```sql
-- Reflections table (optional save)
CREATE TABLE reflections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  session_id UUID REFERENCES sessions(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Encrypted fields (sensitive thought content)
  problem_statement_encrypted TEXT,
  attempted_solutions_encrypted TEXT,
  first_order_outcome_encrypted TEXT,
  second_order_outcome_encrypted TEXT,
  third_order_outcome_encrypted TEXT,
  insight_encrypted TEXT,
  next_step_encrypted TEXT,
  
  -- Voice memo (if used)
  voice_memo_url TEXT,
  
  -- Metadata (not sensitive)
  duration_seconds INTEGER,
  saved BOOLEAN DEFAULT FALSE
);

-- RLS policy
CREATE POLICY "Users can only access own reflections"
  ON reflections FOR ALL
  USING (auth.uid() = user_id);

-- Index for retrieval
CREATE INDEX reflections_user_id_idx ON reflections(user_id);
CREATE INDEX reflections_created_at_idx ON reflections(created_at DESC);
```

#### Component Structure

```
/src/components/reflect/
  - ReflectPrompt.jsx         // Initial "would you like to think?" prompt
  - ProblemStatement.jsx      // Step 1
  - AttemptedSolutions.jsx    // Step 2
  - SecondOrderThinking.jsx   // Steps 3a-3c with visual flowchart
  - InsightCapture.jsx        // Step 4 (text or voice)
  - NextStep.jsx              // Step 5
  - ReflectClosure.jsx        // Step 6 with save option
  - ReflectFlowChart.jsx      // Visual component showing consequence chain
```

#### Event Tracking

```javascript
// Reflect-specific events
'reflect_started': { from_pathway: pathway_type }
'reflect_step_completed': { step: 1-6, duration_seconds }
'reflect_voice_memo_recorded': { duration_seconds }
'reflect_saved': { word_count: total_words }
'reflect_not_saved': {}
'reflect_abandoned': { at_step: 1-6 }
'reflect_completed': { total_duration_seconds, saved: boolean }
```

### C.5 Privacy Considerations

**Reflection content is highly sensitive.** Users may write about:
- Relationship conflicts
- Career anxieties
- Health concerns
- Financial stress

**Protections:**

1. **Encryption:** All text fields encrypted at rest (Supabase column encryption)

2. **Explicit save choice:** User must actively choose to save. Default is "don't save."

3. **No AI analysis:** We do NOT send reflection content to any AI for analysis or suggestions. The second-order thinking framework is the "intelligence"—the user provides the thinking.

4. **Voice memo handling:** If user records voice memo, it's stored in Supabase Storage with user-only access policy. Transcription is NOT performed (privacy).

5. **Deletion:** When user deletes a reflection, it's hard-deleted (not soft-deleted). Voice memos are purged from storage.

### C.6 Success Metrics

| Metric | Target | Why It Matters |
|--------|--------|----------------|
| Reflect adoption rate | 20% of successful sessions | Indicates feature adds value |
| Reflect completion rate | 70% of started | Measures if flow is too long/complex |
| Reflect save rate | 40% of completed | Indicates perceived value of insights |
| 24hr return rate (Reflect users) | 50% higher than non-Reflect | Validates retention hypothesis |
| NPS lift | +10 points for Reflect users | Measures satisfaction impact |

### C.7 Future Extensions (Phase 3+)

1. **Reflection history view** — "Your past insights" gallery showing patterns over time

2. **Insight reminders** — "3 days ago you said your next step was X. How did it go?" (opt-in)

3. **Therapist sharing** — If user has therapist contact and consents, can share specific reflections with therapist before session (B2B clinic integration)

4. **Pattern analysis** — After 10+ reflections, surface themes: "Your reflections often involve [work boundaries / family expectations / health anxiety]" (requires explicit consent for AI analysis)

### C.8 Implementation Priority

**Build order within Phase 1.5:**

1. ReflectPrompt (trigger on Success Path) — 1 day
2. ProblemStatement + AttemptedSolutions (Steps 1-2) — 1 day
3. SecondOrderThinking with visual flowchart (Step 3) — 2 days
4. InsightCapture with voice option (Step 4) — 1 day
5. NextStep + ReflectClosure (Steps 5-6) — 1 day
6. Database schema + save logic — 1 day
7. Event tracking + testing — 1 day

**Total:** ~8 days of development

**Acceptance criteria:**
- User can complete full Reflect flow after SOOTHE pathway
- Voice memo recording works on iOS Safari and Android Chrome
- Reflection saves correctly to database with encryption
- User can choose not to save and data is not persisted
- All events tracked correctly

---

## Integration Notes for Sophia

### Where these sections fit in the PRD:

1. **Data Privacy Architecture** → Insert as new **Section 2.3** (after Supabase Schema)

2. **Error Handling Specifications** → Insert as new **Section 10** (before current Risks & Mitigations, renumber subsequent sections)

3. **Continue to Reflect** → Insert as new **Section 12.1** within Future Vision, but mark as "Phase 1.5 - Promoted from Phase 2"

### Dependencies to note:

- Data Privacy requires `pg_cron` extension in Supabase (check if available on free tier)
- Error Handling requires localStorage for offline backup (already available in browser)
- Continue to Reflect requires voice recording capability (Web Audio API, separate from Speech Recognition)

### Questions for Sophia to consider:

1. **Privacy:** Is the 12-month auto-delete the right retention period? Some users may want longer history for tracking progress.

2. **Error handling:** Should visual-only mode be offered proactively for users on slow connections, or only as fallback?

3. **Reflect:** Is 5-10 minutes too long after a 17-minute pathway? Total session would be 22-27 minutes. May need to test with Adam persona specifically.

---

*End of additions*
