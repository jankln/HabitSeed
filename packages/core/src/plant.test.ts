import { describe, expect, it } from 'vitest';
import { PLANT_STAGES, plantStage } from './plant';

describe('plantStage', () => {
  it('starts as a seed at streak 0', () => {
    const p = plantStage(0);
    expect(p.stage.name).toBe('seed');
    expect(p.index).toBe(0);
    expect(p.nextThreshold).toBe(1);
    expect(p.progressToNext).toBe(0);
  });

  it('advances through the stages at thresholds', () => {
    expect(plantStage(1).stage.name).toBe('sprout');
    expect(plantStage(3).stage.name).toBe('seedling');
    expect(plantStage(7).stage.name).toBe('plant');
    expect(plantStage(21).stage.name).toBe('tree');
  });

  it('computes progress toward the next stage', () => {
    // sprout (1) -> seedling (3): streak 2 is halfway.
    expect(plantStage(2).progressToNext).toBe(0.5);
  });

  it('caps at the final stage', () => {
    const p = plantStage(100);
    expect(p.stage.name).toBe('tree');
    expect(p.index).toBe(PLANT_STAGES.length - 1);
    expect(p.nextThreshold).toBeNull();
    expect(p.progressToNext).toBe(1);
  });

  it('clamps negative streaks to seed', () => {
    expect(plantStage(-5).stage.name).toBe('seed');
  });
});
