import { HeroSection } from '@/components/HeroSection';
import { AffirmationCard } from '@/components/AffirmationCard';
import { MoodCheckIn } from '@/components/MoodCheckIn';
import { VisionBoard } from '@/components/VisionBoard';
import { AuthButton } from '@/components/AuthButton';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserSession } from '@/hooks/useUserSession';


const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { sessionRow, isWithin24Hours } = useUserSession(user);
  // Auto-generated Future You reminders (no stored intentions for now)
  const futureYouReminders = [
    "You're becoming someone who responds to challenges with wisdom and inner strength.",
    "You're learning to trust your pace and honor your progress.",
    "You're building resilience that helps you return to calm more quickly.",
    "You're choosing compassion over criticism, especially with yourself.",
    "You're practicing boundaries that protect your peace.",
    "You're learning to soothe your nervous system with steady breaths.",
    "You're turning setbacks into lessons that guide your next step.",
    "You're strengthening the voice that believes in you.",
    "You're allowing support to meet you where you are.",
    "You're meeting discomfort with curiosity instead of fear.",
    "You're showing up gently, even when it's hard.",
    "You're creating safety inside by listening to your body.",
    "You're becoming more grounded, centered, and steady each day.",
    "You're honoring your needs and acting with quiet confidence."
  ];
  const today = new Date();
  const idx = (today.getFullYear() + today.getMonth() + today.getDate()) % futureYouReminders.length;
  const futureYouReminder = futureYouReminders[idx];

  useEffect(() => {
    if (!loading && !user) {
      // User is not authenticated, redirect to auth
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render main content if user is not authenticated
  if (!user) {
    return null;
  }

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-4 sm:space-y-8">
        {/* Daily Focus Row */}
        <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          <AffirmationCard 
            affirmation="I'm rewiring my brain with every conscious choice I make"
            futureYou={futureYouReminder}
          />
          <MoodCheckIn isFrequentUser={isWithin24Hours} />
        </div>

        {/* Growth & Practice Row */}
        <div className="grid lg:grid-cols-1 gap-8">
          <VisionBoard />
        </div>

        {/* Daily Reflection Section */}
        <div className="bg-card rounded-2xl p-4 sm:p-6 lg:p-8 border border-border/50 shadow-[var(--shadow-gentle)] text-center">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            "Every small step forward is rewiring your brain for healing"
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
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
