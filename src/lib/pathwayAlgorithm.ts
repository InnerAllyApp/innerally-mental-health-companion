// InnerAlly V1: Pathway Algorithm
// Maps body location + energy level to optimal pathway

export type BodyLocation = 'chest' | 'head' | 'stomach' | 'arms_hands' | 'legs_feet' | 'everywhere' | 'nowhere_numb';
export type EnergyLevel = 'overwhelming' | 'low_energy' | 'scattered' | 'disconnected';
export type PathwayType = 'soothe' | 'release' | 'ground' | 'mobilize' | 'transform';

export interface PathwayConfig {
  name: string;
  icon: string;
  color: string;
  outcomeGoal: string;
  anchorMethod: string;
  anchorLabel: string;
  engageActivity: string;
  engageLabel: string;
  integrateMessage: string;
  warningMessage?: string;
  anchorDuration: number; // seconds
  engageDuration: number; // seconds
}

export const pathwayConfigs: Record<PathwayType, PathwayConfig> = {
  soothe: {
    name: 'SOOTHE',
    icon: '🌊',
    color: 'hsl(263, 70%, 50%)',
    outcomeGoal: 'create calm through somatic regulation',
    anchorMethod: 'fire_gazing',
    anchorLabel: 'Fire Gazing',
    engageActivity: 'layered_soundscape',
    engageLabel: 'Guided Soundscape',
    integrateMessage: "You just built your internal calm environment. You chose what you needed while going through a body experience – this is what self-soothing looks like.",
    anchorDuration: 180,
    engageDuration: 720,
  },
  release: {
    name: 'RELEASE',
    icon: '💨',
    color: 'hsl(0, 84%, 60%)',
    outcomeGoal: 'give overwhelm a way out',
    anchorMethod: 'expanding_breath',
    anchorLabel: 'Expanding Breath',
    engageActivity: 'squeeze_vocal_movement',
    engageLabel: 'Squeeze, Vocal & Movement',
    integrateMessage: "You just gave your overwhelm a way out. By breathing bigger, moving, and letting sound escape, you made space inside yourself. This is what healthy release looks like.",
    anchorDuration: 180,
    engageDuration: 720,
  },
  ground: {
    name: 'GROUND',
    icon: '⚓',
    color: 'hsl(30, 6%, 46%)',
    outcomeGoal: 'reconnect to your body and the present',
    anchorMethod: 'body_outline_naming',
    anchorLabel: 'Body Outline Naming',
    engageActivity: 'progressive_body_awareness',
    engageLabel: 'Progressive Body Awareness',
    integrateMessage: "You just reconnected to your body. By naming where you are – head to toes, voice to sensation – you anchored yourself in the present moment. This is what grounding looks like.",
    anchorDuration: 180,
    engageDuration: 720,
  },
  mobilize: {
    name: 'MOBILIZE',
    icon: '⚡',
    color: 'hsl(38, 92%, 50%)',
    outcomeGoal: 'wake up sustainable energy',
    anchorMethod: 'gentle_movement_cues',
    anchorLabel: 'Gentle Movement Cues',
    engageActivity: 'progressive_movement_sequence',
    engageLabel: 'Progressive Movement',
    integrateMessage: "You just woke up your body's energy. By moving gently and building momentum, you activated your system without forcing it. This is what sustainable energy looks like.",
    warningMessage: 'This pathway includes gentle movement. Please find a space where you can move safely.',
    anchorDuration: 180,
    engageDuration: 720,
  },
  transform: {
    name: 'TRANSFORM',
    icon: '✨',
    color: 'hsl(160, 84%, 39%)',
    outcomeGoal: 'shift perspective through compassion',
    anchorMethod: 'compassionate_presence_visualization',
    anchorLabel: 'Compassionate Presence',
    engageActivity: 'externalization_visualization',
    engageLabel: 'Externalization Visualization',
    integrateMessage: "You just shifted your perspective. By stepping outside yourself and offering compassion inward, you changed your relationship with this moment. This is what self-kindness looks like.",
    anchorDuration: 180,
    engageDuration: 720,
  },
};

// Mapping: body_location × energy_level → pathway_type
const pathwayMapping: Record<BodyLocation, Record<EnergyLevel, PathwayType>> = {
  chest: {
    overwhelming: 'soothe',
    low_energy: 'mobilize',
    scattered: 'ground',
    disconnected: 'transform',
  },
  head: {
    overwhelming: 'soothe',
    low_energy: 'mobilize',
    scattered: 'soothe',
    disconnected: 'transform',
  },
  stomach: {
    overwhelming: 'release',
    low_energy: 'mobilize',
    scattered: 'ground',
    disconnected: 'transform',
  },
  arms_hands: {
    overwhelming: 'release',
    low_energy: 'mobilize',
    scattered: 'ground',
    disconnected: 'ground',
  },
  legs_feet: {
    overwhelming: 'release',
    low_energy: 'mobilize',
    scattered: 'ground',
    disconnected: 'ground',
  },
  everywhere: {
    overwhelming: 'release',
    low_energy: 'mobilize',
    scattered: 'soothe',
    disconnected: 'transform',
  },
  nowhere_numb: {
    overwhelming: 'soothe',
    low_energy: 'mobilize',
    scattered: 'ground',
    disconnected: 'transform',
  },
};

export function selectPathway(bodyLocation: BodyLocation, energyLevel: EnergyLevel): PathwayType {
  return pathwayMapping[bodyLocation]?.[energyLevel] ?? 'soothe';
}

export const bodyLocationLabels: Record<BodyLocation, { label: string; description: string }> = {
  chest: { label: 'Chest', description: 'Tightness, racing heart, pressure' },
  head: { label: 'Head', description: 'Racing thoughts, tension, headache' },
  stomach: { label: 'Stomach', description: 'Nausea, butterflies, knots' },
  arms_hands: { label: 'Arms & Hands', description: 'Tension, tingling, clenching' },
  legs_feet: { label: 'Legs & Feet', description: 'Restlessness, heaviness, weakness' },
  everywhere: { label: 'Everywhere', description: 'Whole body activation' },
  nowhere_numb: { label: 'Nowhere / Numb', description: 'Disconnected, can\'t feel' },
};

export const energyLevelOptions: { value: EnergyLevel; icon: string; label: string; description: string }[] = [
  { value: 'overwhelming', icon: '🔥', label: 'Overwhelming', description: "Too much energy, can't calm down" },
  { value: 'low_energy', icon: '🧊', label: 'Low Energy', description: "Drained, exhausted, can't get moving" },
  { value: 'scattered', icon: '🌊', label: 'Scattered', description: "Energy everywhere, can't focus" },
  { value: 'disconnected', icon: '➖', label: 'Disconnected', description: "Numb, shut down, can't feel" },
];
