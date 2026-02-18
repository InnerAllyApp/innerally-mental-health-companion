import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { AuthButton } from '@/components/AuthButton';
import { Button } from '@/components/ui/button';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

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

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10">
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

      {/* Hero */}
      <section className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight max-w-lg">
          What does your body need{' '}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            right now?
          </span>
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md text-lg">
          Two quick questions. One matched pathway. 
          Feel better in under 20 minutes.
        </p>
        <Button 
          size="lg" 
          onClick={() => navigate('/select-body')}
          className="text-lg px-10 py-6 rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          Begin
        </Button>
        <p className="mt-4 text-xs text-muted-foreground">
          *Not a replacement for professional mental health care
        </p>
      </section>

      {/* How it works */}
      <section className="max-w-2xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-card rounded-2xl p-4 border border-border/50">
            <div className="text-2xl mb-2">🫁</div>
            <h3 className="font-semibold text-foreground text-sm mb-1">Where do you feel it?</h3>
            <p className="text-xs text-muted-foreground">Tap your body location</p>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border/50">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-semibold text-foreground text-sm mb-1">What's your energy?</h3>
            <p className="text-xs text-muted-foreground">Choose your state</p>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border/50">
            <div className="text-2xl mb-2">🌊</div>
            <h3 className="font-semibold text-foreground text-sm mb-1">Matched pathway</h3>
            <p className="text-xs text-muted-foreground">~17 min guided</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
