import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Clock, ExternalLink, Heart } from 'lucide-react';

export const Privacy = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-foreground">Your Privacy & Safety</h1>
        <p className="text-lg text-muted-foreground">
          InnerAlly is designed with your privacy and wellbeing at the center
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Data Privacy */}
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Shield className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Data Privacy</h2>
            </div>
            
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 text-primary" />
                <p>
                  <strong>Voice recordings auto-delete after 5 minutes</strong> - 
                  No audio data is stored permanently on our servers unless the user (you) decide to select to keep for your record. We will only keep all written and recorded responses up to 1 year.
                </p>
              </div>
              
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 mt-0.5 text-primary" />
                <p>
                  <strong>No personal data stored permanently</strong> - 
                  Your mood check-ins and preferences are kept locally on your device only.
                </p>
              </div>
              
              <div className="flex items-start gap-2">
                <ExternalLink className="h-4 w-4 mt-0.5 text-primary" />
                <p>
                  <strong>MyNoise links open in new tabs</strong> - 
                  Your interaction data stays with MyNoise.net, we don't track your usage there.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Crisis Support */}
        <Card className="p-6 bg-gradient-to-br from-success/5 to-success/10 border-success/20">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Heart className="h-6 w-6 text-success" />
              <h2 className="text-xl font-semibold text-foreground">Crisis Support</h2>
            </div>
            
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong>Crisis resources provided but not logged</strong> - 
                When you indicate you're in crisis, we show support resources immediately 
                without storing this information.
              </p>
              
              <div className="bg-muted/30 p-3 rounded-lg space-y-2">
                <p className="font-medium text-foreground">Always Available:</p>
                <p>📞 <strong>988</strong> - Suicide & Crisis Lifeline</p>
                <p>💬 <strong>Text HOME to 741741</strong> - Crisis Text Line</p>
                <p>🚨 <strong>Call 911</strong> if in immediate danger</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* How We Protect You */}
      <Card className="p-6 bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground text-center">
            How InnerAlly Protects Your Wellbeing
          </h2>
          
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="text-center space-y-2">
              <div className="text-2xl">🔒</div>
              <h3 className="font-medium text-foreground">Local Storage Only</h3>
              <p className="text-muted-foreground">
                Your mood data and preferences are stored only on your device.
              </p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="text-2xl">⚡</div>
              <h3 className="font-medium text-foreground">Immediate Crisis Support</h3>
              <p className="text-muted-foreground">
                Crisis resources appear instantly without any data collection.
              </p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="text-2xl">🌊</div>
              <h3 className="font-medium text-foreground">External Partners</h3>
              <p className="text-muted-foreground">
                Soundscape links redirect safely to MyNoise.net's own privacy policy.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Important Notice */}
      <Card className="p-6 bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground text-center">
            Important Notice
          </h2>
          
          <div className="text-sm text-muted-foreground space-y-3">
            <p className="text-center">
              <strong className="text-foreground">InnerAlly is a wellness companion, not a replacement for professional mental health care.</strong>
            </p>
            
            <p>
              If you're experiencing persistent mental health challenges, thoughts of self-harm, 
              or are in crisis, please reach out to a licensed mental health professional, 
              your doctor, or emergency services immediately.
            </p>
            
            <p>
              This app is designed to support your daily emotional wellbeing and provide 
              immediate grounding techniques when needed.
            </p>
          </div>
        </div>
      </Card>

      {/* Back Button */}
      <div className="text-center">
        <Button 
          onClick={() => window.location.href = '/'}
          variant="outline"
          className="px-8"
        >
          ← Back to InnerAlly
        </Button>
      </div>
    </div>
  );
};