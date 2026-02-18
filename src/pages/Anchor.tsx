import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { FireGazing } from '@/components/anchor/FireGazing';
import { ProgressIndicator } from '@/components/shared/ProgressIndicator';

const Anchor = () => {
  const navigate = useNavigate();
  const { logEvent, session } = useSession();

  const handleComplete = async () => {
    await logEvent('anchor_completed', {
      pathway_type: session.pathwayType,
      anchor_method: session.anchorMethod,
    });
    navigate('/engage');
  };

  // For Phase 1, only SOOTHE (fire_gazing) is implemented
  return <FireGazing onComplete={handleComplete} />;
};

export default Anchor;
