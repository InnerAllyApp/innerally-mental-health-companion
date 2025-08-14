import { Button } from '@/components/ui/button';
import { Sparkles, Heart } from 'lucide-react';
import heroImage from '@/assets/hero-healing.jpg';

export const HeroSection = () => {
  return (
    <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage} 
          alt="Peaceful healing environment" 
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background/80 to-secondary/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="h-6 w-6 text-primary" />
          <span className="text-primary font-medium tracking-wide">INNERALLY</span>
          <Heart className="h-5 w-5 text-accent" />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
          Your Personal{' '}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Transformation
          </span>{' '}
          Companion
        </h1>
        
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          Gentle guidance for healing your inner critic, building self-worth, 
          and becoming the confident, secure person you're meant to be.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button 
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg shadow-[var(--shadow-gentle)] hover:shadow-[var(--shadow-warm)] transition-all"
          >
            Begin Your Journey
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            className="border-accent/50 text-accent hover:bg-accent/10 px-8 py-3 text-lg"
          >
            Take Daily Check-in
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 flex flex-wrap justify-center items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-success rounded-full"></div>
            Privacy-first design
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-primary rounded-full"></div>
            Personalized for you
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-accent rounded-full"></div>
            Science-backed practices
          </div>
        </div>
      </div>
    </section>
  );
};