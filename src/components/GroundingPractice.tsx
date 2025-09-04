import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Brain, Mic, MicOff, PenTool, Hand, Heart, Zap, Play, Trash2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface TouchSensation {
  [key: string]: string;
  area: 'chest' | 'stomach' | 'shoulders';
  heavyLight: 'heavy' | 'light' | '';
  tightLoose: 'tight' | 'loose' | '';
  hotCool: 'hot' | 'cool' | '';
  numbNeutral: 'numb' | 'neutral' | '';
}

const TOUCH_AREAS = [
  { key: 'chest', label: 'Chest', icon: <Heart className="h-4 w-4" /> },
  { key: 'stomach', label: 'Stomach', icon: <Zap className="h-4 w-4" /> },
  { key: 'shoulders', label: 'Shoulders', icon: <Hand className="h-4 w-4" /> }
] as const;

const SENSATION_OPTIONS = [
  { key: 'heavyLight', label: 'Heavy/Light:', options: ['heavy', 'light'] },
  { key: 'tightLoose', label: 'Tight/Loose:', options: ['tight', 'loose'] },
  { key: 'hotCool', label: 'Hot/Cool:', options: ['hot', 'cool'] },
  { key: 'numbNeutral', label: 'Numb/Neutral:', options: ['numb', 'neutral'] }
] as const;

export const GroundingPractice = ({ onComplete }: { onComplete?: () => void }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [voiceMemoSessionId, setVoiceMemoSessionId] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showKeepDialog, setShowKeepDialog] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(0);
  
  // Track kept voice memos for each step
  const [keptVoiceMemos, setKeptVoiceMemos] = useState<number[]>([]);
  
  // Step responses
  const [seeResponses, setSeeResponses] = useState<string[]>([]);
  const [touchResponses, setTouchResponses] = useState<string[]>([]);
  const [touchAreaResponses, setTouchAreaResponses] = useState<string[]>([]);
  const [smellResponses, setSmellResponses] = useState<string[]>([]);
  const [tasteResponses, setTasteResponses] = useState<string[]>([]);
  
  // Touch sensations
  const [touchSensations, setTouchSensations] = useState<TouchSensation[]>([]);
  const [strongestSensation, setStrongestSensation] = useState('');
  
  // Current input
  const [currentInput, setCurrentInput] = useState('');
  const [currentSensation, setCurrentSensation] = useState<TouchSensation>({
    area: 'chest',
    heavyLight: '',
    tightLoose: '',
    hotCool: '',
    numbNeutral: ''
  });

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const steps = [
    { 
      title: "Begin Grounding", 
      content: "Take a deep breath and look around you. We'll go through your 5 senses to bring you into the present moment.",
      icon: <Brain className="h-5 w-5" />
    },
    { 
      title: "5 Things You See", 
      content: "Look around and name 5 things you can see right now. Take your time and really notice them.",
      icon: <div className="text-lg">👁️</div>,
      responseType: 'see'
    },
    { 
      title: "4 Things You Feel", 
      content: "Touch 4 different objects around you and describe how they feel. Notice their texture, temperature, and weight.",
      icon: <Hand className="h-5 w-5" />,
      responseType: 'touch'
    },
    { 
      title: "3 Things You Touch", 
      content: "Focus on 3 different areas: your chest, stomach, or shoulders. Touch the area that you feel the tightness in and breathe into the sensations. For the area you touched, notice and record the sensation to help you regulate.",
      icon: <Hand className="h-5 w-5" />,
      responseType: 'touch_areas',
      hasSensations: true
    },
    { 
      title: "Write out your observation", 
      content: "Practice box breathing (inhale 4 seconds, hold 4 seconds, exhale 4 seconds, hold 4 seconds; repeat 3x) into that area and stay present with the sensation, notice it until you feel your body becomes lighter. Now, describe 2 different smells.",
      icon: <Heart className="h-5 w-5" />,
      responseType: 'smell',
      placeholder: "Describe what you smell..."
    },
    { 
      title: "1 Thing You Taste", 
      content: "Notice what you can taste right now, or take a sip of water and describe the taste.",
      icon: <div className="text-lg">👅</div>,
      responseType: 'taste'
    },
    { 
      title: "Complete", 
      content: "Take another deep breath. You are here, you are present, you are safe. Well done.",
      icon: <div className="text-lg">✨</div>
    }
  ];

  // Initialize session on mount
  useEffect(() => {
    initializeSession();
  }, []);

  // Timer countdown effect
  useEffect(() => {
    if (showKeepDialog && (timerMinutes > 0 || timerSeconds > 0)) {
      const timer = setTimeout(() => {
        if (timerSeconds > 0) {
          setTimerSeconds(timerSeconds - 1);
        } else if (timerMinutes > 0) {
          setTimerMinutes(timerMinutes - 1);
          setTimerSeconds(59);
        }
      }, 1000);

      return () => clearTimeout(timer);
    } else if (showKeepDialog && timerMinutes === 0 && timerSeconds === 0) {
      // Auto-delete when timer expires
      handleDeleteRecording();
    }
  }, [showKeepDialog, timerMinutes, timerSeconds]);

  const initializeSession = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('grounding_sessions')
        .insert({ user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      setSessionId(data.id);
    } catch (error) {
      console.error('Error initializing session:', error);
      toast({
        title: "Error",
        description: "Failed to start grounding session.",
        variant: "destructive",
      });
    }
  };

  const addResponse = async () => {
    if (!currentInput.trim() || !sessionId) return;

    const step = steps[currentStep];
    const newResponse = currentInput.trim();

    try {
      let updateData: any = {};
      
      switch (step.responseType) {
        case 'see':
          const newSeeResponses = [...seeResponses, newResponse];
          setSeeResponses(newSeeResponses);
          updateData.see_responses = newSeeResponses;
          break;
        case 'touch':
          const newTouchResponses = [...touchResponses, newResponse];
          setTouchResponses(newTouchResponses);
          updateData.touch_responses = newTouchResponses;
          break;
        case 'touch_areas':
          const newTouchAreaResponses = [...touchAreaResponses, newResponse];
          setTouchAreaResponses(newTouchAreaResponses);
          updateData.touch_responses = newTouchAreaResponses;
          break;
        case 'smell':
          const newSmellResponses = [...smellResponses, newResponse];
          setSmellResponses(newSmellResponses);
          updateData.smell_responses = newSmellResponses;
          break;
        case 'taste':
          const newTasteResponses = [...tasteResponses, newResponse];
          setTasteResponses(newTasteResponses);
          updateData.taste_responses = newTasteResponses;
          break;
      }

      await supabase
        .from('grounding_sessions')
        .update(updateData)
        .eq('id', sessionId);

      setCurrentInput('');
    } catch (error) {
      console.error('Error saving response:', error);
    }
  };

  const addSensation = async () => {
    if (!sessionId) return;

    const newSensation = { ...currentSensation };
    const newSensations = [...touchSensations, newSensation];
    setTouchSensations(newSensations);

    try {
      await supabase
        .from('grounding_sessions')
        .update({ touch_sensations: newSensations })
        .eq('id', sessionId);

      setCurrentSensation({
        area: 'chest',
        heavyLight: '',
        tightLoose: '',
        hotCool: '',
        numbNeutral: ''
      });
    } catch (error) {
      console.error('Error saving sensation:', error);
    }
  };

  const saveStrongestSensation = async () => {
    if (!strongestSensation || !sessionId) return;

    try {
      await supabase
        .from('grounding_sessions')
        .update({ strongest_sensation: strongestSensation })
        .eq('id', sessionId);
    } catch (error) {
      console.error('Error saving strongest sensation:', error);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeSession();
    }
  };

  const completeSession = async () => {
    if (!sessionId) return;

    try {
      await supabase
        .from('grounding_sessions')
        .update({ completed_at: new Date().toISOString() })
        .eq('id', sessionId);

      onComplete?.();
    } catch (error) {
      console.error('Error completing session:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = () => {
        setHasRecording(true);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Error",
        description: "Unable to access microphone.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = async () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      
      // Wait for the recording to be processed
      setTimeout(async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        
        // Save recording to Supabase storage and create voice memo session
        await saveRecordingToStorage(audioBlob);
        
        // Show keep/delete dialog with timer
        setShowKeepDialog(true);
        setTimerMinutes(5);
        setTimerSeconds(0);
      }, 100);
    }
  };

  const saveRecordingToStorage = async (blob: Blob) => {
    if (!user || !sessionId) return;

    try {
      const currentStepType = steps[currentStep].responseType;
      if (!currentStepType) return;

      const fileName = `grounding_${sessionId}_${currentStepType}_${Date.now()}.webm`;
      const filePath = `${user.id}/${fileName}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('voice-memos')
        .upload(filePath, blob);

      if (uploadError) throw uploadError;

      // Create voice memo session record
      const { data, error } = await supabase
        .from('voice_memo_grounding_sessions')
        .insert({
          user_id: user.id,
          grounding_session_id: sessionId,
          file_path: filePath,
          step_type: currentStepType
        })
        .select()
        .single();

      if (error) throw error;
      setVoiceMemoSessionId(data.id);

    } catch (error) {
      console.error('Error saving recording:', error);
      toast({
        title: "Error",
        description: "Failed to save recording.",
        variant: "destructive",
      });
    }
  };

  const playRecording = () => {
    if (audioBlob && !isPlaying) {
      const audio = new Audio(URL.createObjectURL(audioBlob));
      setIsPlaying(true);
      
      audio.onended = () => {
        setIsPlaying(false);
      };
      
      audio.play().catch(error => {
        console.error('Error playing audio:', error);
        setIsPlaying(false);
      });
    }
  };

  const handleKeepRecording = async () => {
    if (!voiceMemoSessionId) return;

    try {
      await supabase
        .from('voice_memo_grounding_sessions')
        .update({ 
          keep_recording: true, 
          completed_at: new Date().toISOString(),
          auto_delete_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year from now
        })
        .eq('id', voiceMemoSessionId);

      // Add current step to kept voice memos
      setKeptVoiceMemos(prev => [...prev, currentStep]);

      setShowKeepDialog(false);
      toast({
        title: "Recording Saved",
        description: "Your voice memo is kept",
      });
      
      resetRecordingState();
    } catch (error) {
      console.error('Error keeping recording:', error);
      toast({
        title: "Error",
        description: "Failed to save recording.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRecording = async () => {
    if (!voiceMemoSessionId) return;

    try {
      // Mark for deletion
      await supabase
        .from('voice_memo_grounding_sessions')
        .update({ keep_recording: false })
        .eq('id', voiceMemoSessionId);

      setShowKeepDialog(false);
      toast({
        title: "Recording Deleted",
        description: "Your voice memo has been deleted.",
      });
      
      resetRecordingState();
    } catch (error) {
      console.error('Error deleting recording:', error);
    }
  };

  const resetRecordingState = () => {
    setHasRecording(false);
    setAudioBlob(null);
    setVoiceMemoSessionId(null);
    setTimerMinutes(5);
    setTimerSeconds(0);
  };

  const currentStepData = steps[currentStep];
  const canProceedFromResponseStep = () => {
    // Check if user has a kept voice memo for this step
    if (keptVoiceMemos.includes(currentStep)) {
      return true;
    }
    
    const step = steps[currentStep];
    if (!step.responseType) return true;
    
    switch (step.responseType) {
      case 'see': return seeResponses.length >= 5;
      case 'touch': return touchResponses.length >= 4;
      case 'smell': return smellResponses.length >= 2;
      case 'taste': return tasteResponses.length >= 1;
      default: return true;
    }
  };

  const canProceedFromSensationStep = () => {
    // Check if user has a kept voice memo for this step
    if (keptVoiceMemos.includes(currentStep)) {
      return true;
    }
    return touchSensations.length >= 1;
  };

  const canProceed = () => {
    if (currentStepData.hasSensations) return canProceedFromSensationStep();
    if (currentStepData.responseType) return canProceedFromResponseStep();
    return true;
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 shadow-[var(--shadow-gentle)]">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-2">
            {currentStepData.icon}
            <h3 className="text-xl font-semibold text-foreground">
              5-4-3-2-1 Grounding
            </h3>
          </div>
          <Badge className="bg-primary/10 text-primary border-primary/30">
            Step {currentStep + 1} of {steps.length}
          </Badge>
          <h4 className="text-lg font-medium text-foreground">
            {currentStepData.title}
          </h4>
        </div>

        {/* Content */}
        <div className="bg-card/50 p-6 rounded-lg border border-border/30">
          <p className="text-lg text-center text-foreground leading-relaxed">
            {currentStepData.content}
          </p>
        </div>

        {/* Response Collection - NOT for touch sensations step */}
        {currentStepData.responseType && !currentStepData.hasSensations && (
          <div className="bg-muted/20 p-4 rounded-lg border border-muted/40 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">
                Your Responses ({
                  currentStepData.responseType === 'see' ? seeResponses.length :
                  currentStepData.responseType === 'touch' ? touchResponses.length :
                  currentStepData.responseType === 'smell' ? smellResponses.length :
                  tasteResponses.length
                } / {
                  currentStepData.responseType === 'see' ? 5 :
                  currentStepData.responseType === 'touch' ? 4 :
                  currentStepData.responseType === 'smell' ? 2 : 1
                })
              </p>
            </div>
            
            <div className="space-y-2">
              <Textarea
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder={currentStepData.placeholder || `Describe what you ${currentStepData.responseType}...`}
                className="min-h-[80px] resize-none"
              />
              <Button
                onClick={addResponse}
                size="sm"
                variant="outline"
                disabled={!currentInput.trim()}
                className="w-full"
              >
                <PenTool className="h-4 w-4 mr-2" />
                Add Response
              </Button>
            </div>

            {/* Voice Recording */}
            <div className="pt-3 border-t border-border/30">
              <p className="text-xs text-muted-foreground mb-2">
                Or record a voice memo
              </p>
              
              {!hasRecording ? (
                <Button
                  onClick={isRecording ? stopRecording : startRecording}
                  variant={isRecording ? "destructive" : "outline"}
                  size="sm"
                  className="w-full"
                >
                  {isRecording ? (
                    <>
                      <MicOff className="h-4 w-4 mr-2" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 mr-2" />
                      Record Response
                    </>
                  )}
                </Button>
              ) : (
                <div className="space-y-2">
                  <Button
                    onClick={playRecording}
                    disabled={isPlaying}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {isPlaying ? 'Playing...' : 'Play Recording'}
                  </Button>
                  <div className="text-xs text-center text-muted-foreground">
                    Recording saved. Decision required in 5 minutes.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Voice Recording for Touch Sensations Step Only */}
        {currentStepData.hasSensations && (
          <div className="bg-muted/20 p-4 rounded-lg border border-muted/40 space-y-4">
            <p className="text-xs text-muted-foreground mb-2">
              Record a voice memo for this step (optional)
            </p>
            <div className="flex items-center justify-center">
              {!hasRecording ? (
                <Button
                  onClick={isRecording ? stopRecording : startRecording}
                  size="sm"
                  variant={isRecording ? "destructive" : "outline"}
                  className="w-full"
                >
                  {isRecording ? (
                    <>
                      <MicOff className="h-4 w-4 mr-2" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 mr-2" />
                      Record Response
                    </>
                  )}
                </Button>
              ) : (
                <div className="space-y-2">
                  <Button
                    onClick={playRecording}
                    disabled={isPlaying}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {isPlaying ? 'Playing...' : 'Play Recording'}
                  </Button>
                  <div className="text-xs text-center text-muted-foreground">
                    Recording saved. Decision required in 5 minutes.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Touch Sensations Step */}
        {currentStepData.hasSensations && (
          <div className="bg-muted/20 p-4 rounded-lg border border-muted/40 space-y-4">
            <p className="text-sm font-medium text-foreground">
              Record Sensations ({touchSensations.length} / 1)
            </p>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">Touch Area:</label>
                <div className="grid grid-cols-3 gap-2">
                  {TOUCH_AREAS.map((area) => (
                    <Button
                      key={area.key}
                      onClick={() => setCurrentSensation(prev => ({ ...prev, area: area.key as any }))}
                      variant={currentSensation.area === area.key ? "default" : "outline"}
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      {area.icon}
                      {area.label}
                    </Button>
                  ))}
                </div>
              </div>

              {SENSATION_OPTIONS.map((option) => (
                <div key={option.key}>
                  <label className="text-sm text-foreground mb-2 block">
                    {option.label}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {option.options.map((opt) => (
                      <Button
                        key={opt}
                        onClick={() => setCurrentSensation(prev => ({ ...prev, [option.key]: opt }))}
                        variant={currentSensation[option.key as keyof TouchSensation] === opt ? "default" : "outline"}
                        size="sm"
                        className="capitalize"
                      >
                        {opt}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}

              <Button
                onClick={addSensation}
                disabled={!currentSensation.heavyLight || !currentSensation.tightLoose || !currentSensation.hotCool || !currentSensation.numbNeutral}
                className="w-full"
              >
                Add Sensation
              </Button>
            </div>
          </div>
        )}


        {/* Navigation */}
        <div className="flex gap-2">
          {currentStep > 0 && (
            <Button
              variant="outline"
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1"
            >
              Back
            </Button>
          )}
          <Button
            onClick={nextStep}
            disabled={!canProceed()}
            className="flex-1"
          >
            {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
          </Button>
        </div>
      </div>

      {/* Keep/Delete Recording Dialog */}
      <Dialog open={showKeepDialog} onOpenChange={setShowKeepDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Keep Your Recording?</DialogTitle>
            <DialogDescription>
              Would you like to keep your voice memo? It will be stored securely for 24 hours.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="text-muted-foreground">Auto-delete in:</span>
                <span className="font-mono font-medium text-foreground">
                  {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                </span>
              </div>
            </div>

            {audioBlob && (
              <Button
                onClick={playRecording}
                disabled={isPlaying}
                variant="outline"
                className="w-full"
              >
                <Play className="h-4 w-4 mr-2" />
                {isPlaying ? 'Playing...' : 'Listen to Recording'}
              </Button>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleDeleteRecording}
                variant="destructive"
                className="flex-1"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
              <Button
                onClick={handleKeepRecording}
                className="flex-1"
              >
                <Save className="h-4 w-4 mr-2" />
                Keep (24h)
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};