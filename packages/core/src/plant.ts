/**
 * The "Seed" gamification: a habit's streak grows a plant through stages.
 * Stage is derived purely from the current streak so it stays in sync with the
 * check-off data and needs no separate storage.
 */

export type PlantStageName = 'seed' | 'sprout' | 'seedling' | 'plant' | 'tree';

export interface PlantStageDef {
  name: PlantStageName;
  /** Minimum streak (inclusive) to reach this stage. */
  threshold: number;
  emoji: string;
  label: string;
}

/** Ordered stages with their streak thresholds. */
export const PLANT_STAGES: readonly PlantStageDef[] = [
  { name: 'seed', threshold: 0, emoji: '🌰', label: 'Seed' },
  { name: 'sprout', threshold: 1, emoji: '🌱', label: 'Sprout' },
  { name: 'seedling', threshold: 3, emoji: '🌿', label: 'Seedling' },
  { name: 'plant', threshold: 7, emoji: '🪴', label: 'Plant' },
  { name: 'tree', threshold: 21, emoji: '🌳', label: 'Tree' },
] as const;

export interface PlantState {
  stage: PlantStageDef;
  /** 0-based index into {@link PLANT_STAGES}. */
  index: number;
  /** Streak needed for the next stage, or null at the final stage. */
  nextThreshold: number | null;
  /** Progress toward the next stage in [0, 1]; 1 at the final stage. */
  progressToNext: number;
}

/** Resolve the plant state for a given streak length. */
export function plantStage(streak: number): PlantState {
  const s = Math.max(0, Math.floor(streak));

  let index = 0;
  for (let i = 0; i < PLANT_STAGES.length; i++) {
    if (s >= PLANT_STAGES[i]!.threshold) index = i;
    else break;
  }

  const stage = PLANT_STAGES[index]!;
  const next = PLANT_STAGES[index + 1];

  if (!next) {
    return { stage, index, nextThreshold: null, progressToNext: 1 };
  }

  const span = next.threshold - stage.threshold;
  const progressToNext = span <= 0 ? 1 : Math.min(1, (s - stage.threshold) / span);
  return { stage, index, nextThreshold: next.threshold, progressToNext };
}
