interface ProgressIndicatorProps {
  steps: string[];
  currentStep: number;
}

export const ProgressIndicator = ({ steps, currentStep }: ProgressIndicatorProps) => {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center gap-2">
          <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium transition-all ${
            i < currentStep
              ? 'bg-primary text-primary-foreground'
              : i === currentStep
              ? 'bg-primary/20 text-primary ring-2 ring-primary'
              : 'bg-muted text-muted-foreground'
          }`}>
            {i < currentStep ? '✓' : i + 1}
          </div>
          {i < steps.length - 1 && (
            <div className={`w-8 h-0.5 ${i < currentStep ? 'bg-primary' : 'bg-muted'}`} />
          )}
        </div>
      ))}
    </div>
  );
};
