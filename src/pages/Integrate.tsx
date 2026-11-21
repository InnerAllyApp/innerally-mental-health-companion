import { useState, useEffect, useRef } from 'react';
import { useSession } from '@/contexts/SessionContext';
import { IdentityMessage } from '@/components/integrate/IdentityMessage';
import { SelfAssessment } from '@/components/integrate/SelfAssessment';
import { SuccessPath } from '@/components/integrate/SuccessPath';
import { SupportPath } from '@/components/integrate/SupportPath';
import { NvcPrompt } from '@/components/integrate/NvcPrompt';
import { track } from '@/lib/analytics/track';

type IntegrateStep = 'identity' | 'assessment' | 'nvc' | 'result';

const Integrate = () => {
  const [step, setStep] = useState<IntegrateStep>('identity');
  const [rating, setRating] = useState<number>(0);
  const { session, logEvent } = useSession();
  const firedSteps = useRef(new Set<string>());

  const pathwayType = session.pathwayType ?? 'soothe';

  // Fire step-entry events exactly once per step transition
  useEffect(() => {
    if (step === 'identity' && !firedSteps.current.has('identity')) {
      firedSteps.current.add('identity');
      track('identity_message_viewed', { pathway_type: pathwayType });
    }
  }, [step, pathwayType]);

  useEffect(() => {
    if (step === 'result' && !firedSteps.current.has('result')) {
      firedSteps.current.add('result');
      if (rating >= 8) {
        track('success_path_shown', { outcome_rating: rating });
      } else {
        track('support_path_shown', { outcome_rating: rating });
      }
    }
  }, [step, rating]);

  const handleIdentityComplete = () => {
    setStep('assessment');
  };

  const handleRate = async (r: number) => {
    setRating(r);
    await logEvent('integrate_rating_submitted', { outcome_rating: r });
    setStep('nvc');
  };

  if (step === 'identity') {
    return <IdentityMessage pathwayType={pathwayType} onComplete={handleIdentityComplete} />;
  }

  if (step === 'assessment') {
    return <SelfAssessment onRate={handleRate} />;
  }

  if (step === 'nvc') {
    return <NvcPrompt rating={rating} onComplete={() => setStep('result')} />;
  }

  // Rating 8-10 = Success, 1-7 = Support
  if (rating >= 8) {
    return <SuccessPath rating={rating} />;
  }

  return <SupportPath rating={rating} />;
};

export default Integrate;
