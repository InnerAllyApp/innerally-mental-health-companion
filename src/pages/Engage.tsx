import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { LayeredSoundscapeSoothe } from '@/components/engage/LayeredSoundscapeSoothe';

const Engage = () => {
  const navigate = useNavigate();
  const { logEvent, session } = useSession();

  const handleComplete = async () => {
    await logEvent('engage_completed', {
      pathway_type: session.pathwayType,
      engage_activity: session.engageActivity,
    });
    navigate('/integrate');
  };

  // For Phase 1, only SOOTHE (layered_soundscape) is implemented
  return <LayeredSoundscapeSoothe onComplete={handleComplete} />;
};

export default Engage;
