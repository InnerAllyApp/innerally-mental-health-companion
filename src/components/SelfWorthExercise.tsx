import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Heart, Mic, MicOff, Play, Save, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const SelfWorthExercise = ({ onComplete }: { onComplete?: () => void }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showKeepDialog, setShowKeepDialog] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(0);
  
  // Step responses
  const [responses, setResponses] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [keptVoiceMemos, setKeptVoiceMemos] = useState<number[]>([]);

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const steps = [
    { 
      title: "Welcome to Self-Worth Building", 
      content: "This exercise will guide you through recognizing your inherent worth and value. Take your time with each step.",
      icon: <Heart className="h-5 w-5" />
    },
    { 
      title: "Your Strengths", 
      content: "Write down 3 personal strengths or qualities you possess. These can be anything from kindness to determination.",
      responseRequired: true
    },
    { 
      title: "Recent Accomplishments", 
      content: "List 3 things you've accomplished recently, no matter how small. This could be making a meal, helping someone, or learning something new.",
      responseRequired: true
    },
    { 
      title: "What You're Grateful For", 
      content: "Write 3 things about yourself that you're grateful for. This could be your health, your creativity, or your relationships.",
      responseRequired: true
    },
    { 
      title: "Your Value to Others", 
      content: "Think about how you positively impact others. Write down 3 ways you make a difference in people's lives.",
      responseRequired: true
    },
    { 
      title: "Complete", 
      content: "You've taken an important step in recognizing your worth. You are valuable, you matter, and you deserve care and respect.",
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
      handleDeleteRecording();
    }
  }, [showKeepDialog, timerMinutes, timerSeconds]);

  const initializeSession = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('self_worth_sessions')
        .insert({ user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      setSessionId(data.id);
    } catch (error) {
      console.error('Error initializing session:', error);
      toast({
        title: "Error",
        description: "Failed to start self-worth session.",
        variant: "destructive",
      });
    }
  };

  const addResponse = async () => {
    if (!currentInput.trim() || !sessionId) return;

    const newResponses = [...responses, currentInput.trim()];
    setResponses(newResponses);

    try {
      await supabase
        .from('self_worth_sessions')
        .update({ 
          session_data: { 
            step: currentStep, 
            responses: newResponses 
          } 
        })
        .eq('id', sessionId);

      setCurrentInput('');
    } catch (error) {
      console.error('Error saving response:', error);
    }
  };

  const nextStep = async () => {
    // Save response if there's one and it's required
    if (currentStepData.responseRequired && currentInput.trim()) {
      await addResponse();
    }
    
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
        .from('self_worth_sessions')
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
      
      setTimeout(async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        setShowKeepDialog(true);
        setTimerMinutes(5);
        setTimerSeconds(0);
      }, 100);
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

  const handleKeepRecording = () => {
    setShowKeepDialog(false);
    setKeptVoiceMemos(prev => [...prev, currentStep]);
    toast({
      title: "Recording Saved",
      description: "Your voice memo is kept",
    });
    resetRecordingState();
  };

  const handleDeleteRecording = () => {
    setShowKeepDialog(false);
    toast({
      title: "Recording Deleted",
      description: "Your voice memo has been deleted.",
    });
    resetRecordingState();
  };

  const resetRecordingState = () => {
    setHasRecording(false);
    setAudioBlob(null);
    setTimerMinutes(5);
    setTimerSeconds(0);
  };

  const currentStepData = steps[currentStep];
  const canProceed = () => {
    if (currentStepData.responseRequired) {
      return currentInput.trim().length > 0 || keptVoiceMemos.includes(currentStep);
    }
    return true;
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 shadow-[var(--shadow-gentle)]">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 mb-2">
              {currentStepData.icon || <Heart className="h-5 w-5" />}
              <h3 className="text-xl font-semibold text-foreground">
                Self-Worth Exercise
              </h3>
            </div>
            <div className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </div>
            <h4 className="text-lg font-medium text-foreground">
              {currentStepData.title}
            </h4>
          </div>

          {/* Content */}
          <div className="text-center">
            <p className="text-muted-foreground leading-relaxed">
              {currentStepData.content}
            </p>
          </div>

          {/* Input Section */}
          {currentStepData.responseRequired && (
            <div className="bg-muted/20 p-4 rounded-lg border border-muted/40 space-y-4">
              <Textarea
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Write your response here..."
                className="min-h-[100px] resize-none"
              />
              

              {/* Voice Recording */}
              <div className="flex items-center justify-center gap-3 pt-2 border-t border-muted/40">
                <span className="text-sm text-muted-foreground">Or record your thoughts:</span>
                {!isRecording && !hasRecording && (
                  <Button
                    onClick={startRecording}
                    size="sm"
                    variant="outline"
                    className="gap-2"
                  >
                    <Mic className="h-4 w-4" />
                    Record
                  </Button>
                )}
                
                {isRecording && (
                  <Button
                    onClick={stopRecording}
                    size="sm"
                    variant="destructive"
                    className="gap-2"
                  >
                    <MicOff className="h-4 w-4" />
                    Stop Recording
                  </Button>
                )}

                {hasRecording && !isRecording && (
                  <Button
                    onClick={playRecording}
                    size="sm"
                    variant="outline"
                    className="gap-2"
                    disabled={isPlaying}
                  >
                    <Play className="h-4 w-4" />
                    {isPlaying ? 'Playing...' : 'Play'}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3">
            {currentStep > 0 && (
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep(currentStep - 1)}
                className="flex-1"
              >
                ← Back
              </Button>
            )}
            
            <Button 
              onClick={nextStep}
              disabled={!canProceed()}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
            >
              {currentStep === steps.length - 1 ? 'Complete' : 'Next →'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Keep/Delete Recording Dialog */}
      <Dialog open={showKeepDialog} onOpenChange={setShowKeepDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Keep your voice memo?
            </DialogTitle>
            <DialogDescription>
              Would you like to keep this recording for your records? It will auto-delete in{' '}
              <span className="font-mono bg-muted px-1 rounded">
                {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
              </span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex gap-3">
            <Button
              onClick={handleDeleteRecording}
              variant="outline"
              className="flex-1 gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
            
            <Button
              onClick={handleKeepRecording}
              className="flex-1 gap-2"
            >
              <Save className="h-4 w-4" />
              Keep (1 year)
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
