import { Privacy } from '@/components/Privacy';

const PrivacyPage = () => {
  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10"
      style={{
        backgroundImage: `url(${'/src/assets/tropical-background.jpg'})`,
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