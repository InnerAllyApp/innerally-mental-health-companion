import { Privacy } from '@/components/Privacy';

const PrivacyPage = () => {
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
        <Privacy />
      </div>
    </div>
  );
};

export default PrivacyPage;