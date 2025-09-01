import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Clock, Heart, Brain, Shield, Mic, MicOff, Play, Pause, Trash2, Save, PenTool } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Practice {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: 'grounding' | 'self-worth' | 'reframe' | 'compassion';
  icon: React.ReactNode;
  content?: string[];
  allowVoiceMemo?: boolean;
  allowTextInput?: boolean;
}

const practices: Practice[] = [
  {
    id: '1',
    title: '5-4-3-2-1 Grounding',
    description: 'Notice 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste',
    duration: '2 min',
    category: 'grounding',
    icon: <Brain className="h-4 w-4" />,
    allowVoiceMemo: true,
    allowTextInput: true,
    content: [
      "Take a deep breath and look around you.",
      "Name 5 things you can SEE around you right now.",
      "Name 4 things you can HEAR at this moment.",
      "Name 3 things you can TOUCH or feel.",
      "Name 2 things you can SMELL.",
      "Name 1 thing you can TASTE.",
      "Take another deep breath. You are here, you are present, you are safe."
    ]
  },
  {
    id: '2',
    title: 'Self-Worth Affirmations',
    description: 'Powerful reminders of your inherent value and strength',
    duration: '3 min',
    category: 'self-worth',
    icon: <Heart className="h-4 w-4" />,
    content: [
      "I am worthy of love and respect exactly as I am.",
      "My feelings are valid and deserve to be heard.",
      "I have survived 100% of my difficult days so far.",
      "I am learning and growing with each experience.",
      "My presence makes a difference in this world.",
      "I choose to be kind to myself today.",
      "I am enough, just as I am right now.",
      "I deserve peace, joy, and happiness.",
      "My voice matters and my story is important.",
      "I am resilient and capable of handling challenges.",
      "I celebrate my progress, no matter how small.",
      "I trust myself to make good decisions.",
      "I am deserving of good things in my life.",
      "I forgive myself for past mistakes and choose growth.",
      "I am a work in progress, and that's perfectly okay."
    ]
  },
  {
    id: '3',
    title: 'Inner Critic Reframe',
    description: 'Transform harsh self-talk into supportive guidance',
    duration: '3 min',
    category: 'reframe',
    icon: <Shield className="h-4 w-4" />,
    content: [
      "Notice the critical voice in your head right now.",
      "What is it saying to you?",
      "Now imagine your best friend was facing this same situation.",
      "What would you say to support and encourage them?",
      "Speak to yourself with that same kindness.",
      "Replace 'I should' with 'I could' or 'I choose to'.",
      "Replace 'I'm stupid' with 'I'm learning'.",
      "Your inner critic thinks it's protecting you, but you can choose a gentler way."
    ]
  }
];

const categoryColors = {
  grounding: 'bg-primary/10 text-primary border-primary/30',
  'self-worth': 'bg-accent/10 text-accent border-accent/30',
  reframe: 'bg-secondary/20 text-secondary-foreground border-secondary/40',
  compassion: 'bg-success/10 text-success border-success/30'
};

export const QuickPractices = () => {
  const [selectedPractice, setSelectedPractice] = useState<Practice | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [showChoiceDialog, setShowChoiceDialog] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const [showCompletion, setShowCompletion] = useState(false);
  const [textObservations, setTextObservations] = useState<string[]>([]);
  const [currentObservation, setCurrentObservation] = useState('');

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (showChoiceDialog && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && sessionId) {
      // Auto-delete after 5 minutes
      handleRecordingChoice(false);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timeLeft, showChoiceDialog, sessionId]);

  const startPractice = (practice: Practice) => {
    console.log('🧘‍♀️ Starting practice:', practice.title);
    setSelectedPractice(practice);
    setCurrentStep(0);
    setIsActive(true);
    setHasRecording(false);
    setSessionId(null);
    setTimeLeft(300);
    setShowCompletion(false);
    setTextObservations([]);
    setCurrentObservation('');
  };

  const startRecording = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to use voice memo functionality.",
        variant: "destructive",
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        await saveRecording(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      
      toast({
        title: "Recording Started",
        description: "Voice memo is now being recorded.",
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Error",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      
      toast({
        title: "Recording Stopped",
        description: "Voice memo has been saved.",
      });
    }
  };

  const saveRecording = async (audioBlob: Blob) => {
    if (!user) return;

    try {
      const fileName = `${user.id}/${Date.now()}_grounding_memo.webm`;
      
      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('voice-memos')
        .upload(fileName, audioBlob);

      if (uploadError) throw uploadError;

      // Create session record
      const { data: sessionData, error: sessionError } = await supabase
        .from('voice_memo_sessions')
        .insert({
          user_id: user.id,
          file_path: fileName,
          practice_type: '5-4-3-2-1'
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      setSessionId(sessionData.id);
      setHasRecording(true);
      
    } catch (error) {
      console.error('Error saving recording:', error);
      toast({
        title: "Save Error",
        description: "Failed to save voice memo.",
        variant: "destructive",
      });
    }
  };

  const nextStep = () => {
    console.log('👆 Next step clicked - Current step:', currentStep);
    if (selectedPractice && currentStep < selectedPractice.content!.length - 1) {
      setCurrentStep(currentStep + 1);
      console.log('📍 Moving to step:', currentStep + 1);
      // Load existing observation for this step
      setCurrentObservation(textObservations[currentStep + 1] || '');
    } else {
      console.log('✅ Practice complete, finishing');
      completePractice();
    }
  };

  const completePractice = () => {
    if (hasRecording && sessionId) {
      setShowChoiceDialog(true);
    } else {
      setShowCompletion(true);
    }
  };

  const handleRecordingChoice = async (keepRecording: boolean) => {
    if (!sessionId) return;

    try {
      const { data, error } = await supabase.functions.invoke('voice-memo-choice', {
        body: { sessionId, keepRecording }
      });

      if (error) throw error;

      setShowChoiceDialog(false);
      setShowCompletion(true);
      
      toast({
        title: keepRecording ? "Recording Saved" : "Recording Deleted",
        description: keepRecording 
          ? "Your voice memo has been saved securely." 
          : "Your voice memo has been permanently deleted.",
      });
    } catch (error) {
      console.error('Error processing choice:', error);
      toast({
        title: "Error",
        description: "Failed to process your choice. Please try again.",
        variant: "destructive",
      });
    }
  };

  const goBack = () => {
    setIsActive(false);
    setSelectedPractice(null);
    setCurrentStep(0);
    setIsRecording(false);
    setHasRecording(false);
    setShowChoiceDialog(false);
    setShowCompletion(false);
    setSessionId(null);
    setTimeLeft(300);
    setTextObservations([]);
    setCurrentObservation('');
    
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
    }
  };

  // Completion Screen
  if (showCompletion) {
    return (
      <Card className="p-8 bg-gradient-to-br from-success/5 to-accent/5 border-success/20 shadow-[var(--shadow-gentle)]" data-component="quick-practices">
        <div className="text-center space-y-6">
          <div className="text-4xl">🌟</div>
          <h3 className="text-2xl font-semibold text-foreground">
            Practice Complete
          </h3>
          <div className="bg-card/50 p-6 rounded-lg border border-border/30">
            <p className="text-lg text-foreground leading-relaxed italic">
              "Grounding yourself is brave. You are not your emotions. You are who you decide to become and you chose to regulate. Take it easy."
            </p>
          </div>
          <Button 
            onClick={goBack}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3"
          >
            Continue Your Journey
          </Button>
        </div>
      </Card>
    );
  }

  // Choice Dialog for Recording
  if (showChoiceDialog) {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    return (
      <>
        <Dialog open={showChoiceDialog} onOpenChange={() => {}}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Keep Your Voice Memo?</DialogTitle>
              <DialogDescription>
                You recorded observations during your grounding practice. Would you like to keep this recording?
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="bg-muted/20 p-3 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">
                  Auto-delete in: <span className="font-mono text-foreground">{minutes}:{seconds.toString().padStart(2, '0')}</span>
                </p>
              </div>
              
              <div className="flex gap-3">
                <Button
                  onClick={() => handleRecordingChoice(false)}
                  variant="outline"
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Recording
                </Button>
                
                <Button
                  onClick={() => handleRecordingChoice(true)}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Keep Recording
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground text-center">
                For your privacy, recordings auto-delete after 5 minutes if no choice is made.
              </p>
            </div>
          </DialogContent>
        </Dialog>
        
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <div className="text-center">
            <p className="text-muted-foreground">Processing your choice...</p>
          </div>
        </Card>
      </>
    );
  }

  if (isActive && selectedPractice) {
    return (
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 shadow-[var(--shadow-gentle)]" data-component="quick-practices">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 mb-2">
              {selectedPractice.icon}
              <h3 className="text-xl font-semibold text-foreground">
                {selectedPractice.title}
              </h3>
            </div>
            <div className="flex justify-center">
              <Badge className={categoryColors[selectedPractice.category]}>
                Step {currentStep + 1} of {selectedPractice.content!.length}
              </Badge>
            </div>
          </div>

          {/* Content */}
          <div className="bg-card/50 p-6 rounded-lg border border-border/30">
            <p className="text-lg text-center text-foreground leading-relaxed">
              {selectedPractice.content![currentStep]}
            </p>
          </div>

          {/* Text Input and Voice Memo for 5-4-3-2-1 practice */}
          {selectedPractice.allowTextInput && currentStep >= 1 && currentStep <= 5 && (
            <div className="bg-muted/20 p-4 rounded-lg border border-muted/40 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">
                  Record Your Observations
                </p>
                <div className="flex gap-2">
                  {textObservations[currentStep - 1] && (
                    <Badge variant="outline" className="text-xs">
                      <PenTool className="h-3 w-3 mr-1" />
                      Written
                    </Badge>
                  )}
                  {hasRecording && (
                    <Badge variant="outline" className="text-xs">
                      <Mic className="h-3 w-3 mr-1" />
                      Recorded
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Text Input */}
              <div className="space-y-2">
                <Textarea
                  value={currentObservation}
                  onChange={(e) => setCurrentObservation(e.target.value)}
                  placeholder={`Write what you ${
                    currentStep === 1 ? 'see' :
                    currentStep === 2 ? 'hear' :
                    currentStep === 3 ? 'can touch or feel' :
                    currentStep === 4 ? 'smell' :
                    'taste'
                  }...`}
                  className="min-h-[80px] resize-none"
                />
                <Button
                  onClick={() => {
                    const newObservations = [...textObservations];
                    newObservations[currentStep - 1] = currentObservation;
                    setTextObservations(newObservations);
                    setCurrentObservation('');
                  }}
                  size="sm"
                  variant="outline"
                  disabled={!currentObservation.trim()}
                  className="w-full"
                >
                  <PenTool className="h-4 w-4 mr-2" />
                  Save Observation
                </Button>
              </div>

              {/* Voice Recording */}
              {selectedPractice.allowVoiceMemo && user && (
                <div className="pt-3 border-t border-border/30">
                  <p className="text-xs text-muted-foreground mb-2">
                    Or record a voice memo (optional)
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={isRecording ? stopRecording : startRecording}
                      variant={isRecording ? "destructive" : "outline"}
                      size="sm"
                      className="flex-1"
                      disabled={hasRecording && !isRecording}
                    >
                      {isRecording ? (
                        <>
                          <MicOff className="h-4 w-4 mr-2" />
                          Stop Recording
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 mr-2" />
                          {hasRecording ? 'Recorded' : 'Start Recording'}
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Voice memos auto-delete after 5 minutes for your privacy
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={goBack}
              className="flex-1"
            >
              ← Back to Practices
            </Button>
            
            <Button 
              onClick={nextStep}
              className="flex-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {currentStep < selectedPractice.content!.length - 1 ? 'Next Step' : 'Complete Practice'}
            </Button>
          </div>

          {/* Progress Indicator */}
          <div className="flex justify-center space-x-2">
            {selectedPractice.content!.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index <= currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-card border-border/50 shadow-[var(--shadow-gentle)]" data-component="quick-practices">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">
            Quick Practices
          </h3>
        </div>

        {/* Practices Grid */}
        <div className="space-y-3">
          {practices.map((practice) => (
            <div
              key={practice.id}
              onClick={() => startPractice(practice)}
              className="p-4 bg-muted/20 rounded-lg border border-border hover:border-primary/30 transition-[var(--transition-healing)] group cursor-pointer hover:scale-[1.02]"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white rounded-md shadow-sm">
                    {practice.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {practice.title}
                      </h4>
                      {practice.allowVoiceMemo && (
                        <Mic className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`text-xs mt-1 ${categoryColors[practice.category]}`}
                    >
                      {practice.category}
                    </Badge>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                  {practice.duration}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {practice.description}
              </p>
            </div>
          ))}
        </div>

        {/* Info */}
        <div className="text-center pt-2">
          <p className="text-sm text-muted-foreground">
            Click any practice above to begin your guided session
          </p>
        </div>
      </div>
    </Card>
  );
};