import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Mic, MicOff, Play, Pause, RotateCcw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface EmotionRating {
  emotion: string;
  rating: number;
}

interface AngerProcessingProps {
  onComplete: () => void;
}

export const AngerProcessing: React.FC<AngerProcessingProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionId, setSessionId] = useState<string>('');
  
  // Response states
  const [whatHappened, setWhatHappened] = useState('');
  const [emotions, setEmotions] = useState<EmotionRating[]>([
    { emotion: '', rating: 5 },
    { emotion: '', rating: 5 },
    { emotion: '', rating: 5 }
  ]);
  const [perspectiveShift, setPerspectiveShift] = useState('');
  const [alignedAction, setAlignedAction] = useState('');
  
  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showKeepDialog, setShowKeepDialog] = useState(false);
  const [countdown, setCountdown] = useState(300); // 5 minutes
  const [recordingPath, setRecordingPath] = useState<string>('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const steps = [
    {
      title: "What happened?",
      content: "Describe the situation that triggered your anger. Take your time to explain what occurred.",
      field: 'whatHappened'
    },
    {
      title: "What emotions are showing up?",
      content: "Identify up to 3 emotions you're experiencing and rate their intensity from 1-10.",
      field: 'emotions'
    },
    {
      title: "Another perspective",
      content: "Try to view this situation from a different angle. What might someone else see? What factors might you not have considered?",
      field: 'perspectiveShift'
    },
    {
      title: "Aligned action",
      content: "Your emotions are valid. What's either a mindset reframe or an action you can take to help release this tension? Focus on actions that don't harm yourself or others.",
      field: 'alignedAction'
    }
  ];

  useEffect(() => {
    initializeSession();
  }, []);

  useEffect(() => {
    if (showKeepDialog && countdown > 0) {
      countdownRef.current = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0 && showKeepDialog) {
      handleDeleteRecording();
    }

    return () => {
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
      }
    };
  }, [countdown, showKeepDialog]);

  const initializeSession = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('anger_processing_responses')
        .insert({
          user_id: user.id,
          session_id: crypto.randomUUID()
        })
        .select()
        .single();

      if (error) throw error;
      setSessionId(data.id);
    } catch (error) {
      console.error('Error initializing session:', error);
      toast.error('Failed to start session');
    }
  };

  const updateResponse = async (field: string, value: any) => {
    if (!sessionId) return;

    try {
      const updateData: any = {};
      updateData[field] = value;

      const { error } = await supabase
        .from('anger_processing_responses')
        .update(updateData)
        .eq('id', sessionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating response:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Failed to start recording');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setShowKeepDialog(true);
      setCountdown(300);
    }
  };

  const playRecording = () => {
    if (audioBlob) {
      const audioUrl = URL.createObjectURL(audioBlob);
      audioRef.current = new Audio(audioUrl);
      audioRef.current.play();
      setIsPlaying(true);
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
    }
  };

  const pauseRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const saveRecordingToStorage = async () => {
    if (!audioBlob || !sessionId) return null;

    try {
      const fileName = `anger-processing-${sessionId}-${Date.now()}.webm`;
      const filePath = `anger-processing/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('voice-memos')
        .upload(filePath, audioBlob);

      if (uploadError) throw uploadError;

      await updateResponse('voice_recording_path', filePath);
      setRecordingPath(filePath);
      return filePath;
    } catch (error) {
      console.error('Error saving recording:', error);
      toast.error('Failed to save recording');
      return null;
    }
  };

  const handleKeepRecording = async () => {
    await saveRecordingToStorage();
    await updateResponse('keep_recording', true);
    setShowKeepDialog(false);
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
    }
    toast.success('Your response has been saved');
  };

  const handleDeleteRecording = async () => {
    await updateResponse('keep_recording', false);
    setAudioBlob(null);
    setShowKeepDialog(false);
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
    }
    toast.info('Recording deleted');
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setIsRecording(false);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const handleNext = async () => {
    const step = steps[currentStep];
    
    if (step.field === 'whatHappened') {
      await updateResponse('what_happened', whatHappened);
    } else if (step.field === 'emotions') {
      const validEmotions = emotions.filter(e => e.emotion.trim() !== '');
      await updateResponse('emotions', validEmotions);
    } else if (step.field === 'perspectiveShift') {
      await updateResponse('perspective_shift', perspectiveShift);
    } else if (step.field === 'alignedAction') {
      await updateResponse('aligned_action', alignedAction);
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeSession();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeSession = async () => {
    try {
      const { error } = await supabase
        .from('anger_processing_responses')
        .update({ 
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        })
        .eq('id', sessionId);

      if (error) throw error;
      onComplete();
    } catch (error) {
      console.error('Error completing session:', error);
      toast.error('Failed to complete session');
    }
  };

  const canProceed = () => {
    const step = steps[currentStep];
    if (step.field === 'whatHappened') return whatHappened.trim().length > 0;
    if (step.field === 'emotions') return emotions.some(e => e.emotion.trim() !== '');
    if (step.field === 'perspectiveShift') return perspectiveShift.trim().length > 0;
    if (step.field === 'alignedAction') return alignedAction.trim().length > 0;
    return true;
  };

  const updateEmotion = (index: number, field: 'emotion' | 'rating', value: string | number) => {
    const newEmotions = [...emotions];
    newEmotions[index] = { ...newEmotions[index], [field]: value };
    setEmotions(newEmotions);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderStepContent = () => {
    const step = steps[currentStep];
    
    switch (step.field) {
      case 'whatHappened':
        return (
          <div className="space-y-4">
            <Textarea
              value={whatHappened}
              onChange={(e) => setWhatHappened(e.target.value)}
              placeholder="Describe what happened that triggered your anger..."
              className="min-h-[120px]"
            />
          </div>
        );
      
      case 'emotions':
        return (
          <div className="space-y-6">
            {emotions.map((emotion, index) => (
              <div key={index} className="space-y-3">
                <div className="flex items-center gap-4">
                  <Label className="text-sm font-medium min-w-[80px]">
                    Emotion {index + 1}:
                  </Label>
                  <Input
                    value={emotion.emotion}
                    onChange={(e) => updateEmotion(index, 'emotion', e.target.value)}
                    placeholder="e.g., anger, frustration, disappointment"
                    className="flex-1"
                  />
                </div>
                {emotion.emotion.trim() && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Intensity: {emotion.rating}/10</Label>
                    </div>
                    <Slider
                      value={[emotion.rating]}
                      onValueChange={(value) => updateEmotion(index, 'rating', value[0])}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      
      case 'perspectiveShift':
        return (
          <div className="space-y-4">
            <Textarea
              value={perspectiveShift}
              onChange={(e) => setPerspectiveShift(e.target.value)}
              placeholder="Consider: What might someone else see in this situation? What factors might you not have considered? What would you tell a friend in this situation?"
              className="min-h-[120px]"
            />
          </div>
        );
      
      case 'alignedAction':
        return (
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                Remember: Focus on actions that won't harm yourself or others. Consider whether you need to take action or practice radical acceptance.
              </p>
            </div>
            <Textarea
              value={alignedAction}
              onChange={(e) => setAlignedAction(e.target.value)}
              placeholder="What mindset reframe or action can help you release this tension? What would be a healthy next step?"
              className="min-h-[120px]"
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg bg-gradient-to-br from-background to-muted/20">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-bold text-primary">
            Anger Processing
          </CardTitle>
          <p className="text-muted-foreground">
            Step {currentStep + 1} of {steps.length}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <h3 className="text-xl font-semibold">{steps[currentStep].title}</h3>
            <p className="text-muted-foreground">{steps[currentStep].content}</p>
          </div>

          {renderStepContent()}

          {/* Voice Recording Section */}
          <div className="border-t pt-6">
            <h4 className="font-medium mb-4">Or record your response:</h4>
            <div className="flex items-center gap-4">
              {!audioBlob ? (
                <Button
                  onClick={isRecording ? stopRecording : startRecording}
                  variant={isRecording ? "destructive" : "outline"}
                  size="sm"
                  className="gap-2"
                >
                  {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
                  {isRecording ? 'Stop Recording' : 'Start Recording'}
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    onClick={isPlaying ? pauseRecording : playRecording}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </Button>
                  <Button
                    onClick={resetRecording}
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                  >
                    <RotateCcw size={16} />
                    Reset
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-6">
            <Button
              onClick={handleBack}
              variant="outline"
              disabled={currentStep === 0}
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
            >
              {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Keep Recording Dialog */}
      <Dialog open={showKeepDialog} onOpenChange={setShowKeepDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Keep your recording?</DialogTitle>
            <DialogDescription>
              Would you like to save this recording? It will be stored securely for 24 hours.
              Auto-delete in: {formatTime(countdown)}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleDeleteRecording} variant="outline">
              Delete
            </Button>
            <Button onClick={handleKeepRecording}>
              Keep Recording
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
