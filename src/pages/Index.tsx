import { HeroSection } from '@/components/HeroSection';
import { AffirmationCard } from '@/components/AffirmationCard';
import { MoodCheckIn } from '@/components/MoodCheckIn';
import { VisionBoard } from '@/components/VisionBoard';
import { AuthButton } from '@/components/AuthButton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserSession } from '@/hooks/useUserSession';

const Index = () => {
  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10"
      style={{
        backgroundImage: `url('/lovable-uploads/e05fea0b-5e24-4a43-a814-e25361e7f34f.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay'
      }}
    >
      <div className="bg-background/80 backdrop-blur-sm min-h-screen">
        <nav className="p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-foreground">InnerAlly</h1>
          <div className="flex items-center gap-4">
            <Link 
              to="/privacy" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Privacy
            </Link>
            <AuthButton />
          </div>
        </nav>
      
      {/* Hero Section */}
      <HeroSection />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        {/* Daily Focus Row */}
        <div className="grid lg:grid-cols-2 gap-8">
          <AffirmationCard 
            affirmation="I'm rewiring my brain with every conscious choice I make"
            futureYou="You're becoming someone who trusts their intuition and acts with confidence."
          />
          <MoodCheckIn />
        </div>

        {/* Growth & Practice Row */}
        <div className="grid lg:grid-cols-1 gap-8">
          <VisionBoard />
        </div>

        {/* Daily Reflection Section */}
        <div className="bg-card rounded-2xl p-8 border border-border/50 shadow-[var(--shadow-gentle)] text-center">
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            "Every small step forward is rewiring your brain for healing"
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Your journey of transformation happens one conscious moment at a time. 
            You're already becoming the person you're meant to be.
          </p>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Index;
