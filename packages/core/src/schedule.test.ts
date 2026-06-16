import { describe, expect, it } from 'vitest';
import { dayProgress, dueHabitsForDay, isDueOn, weeklyProgress } from './schedule';
import { makeHabit } from './_fixtures';

const TUE = '2026-06-16'; // Tuesday
const SUN = '2026-06-14'; // Sunday

describe('isDueOn', () => {
  it('daily habits are always due', () => {
    expect(isDueOn(makeHabit({ frequency: 'daily' }), TUE)).toBe(true);
    expect(isDueOn(makeHabit({ frequency: 'daily' }), SUN)).toBe(true);
  });

  it('weekday habits are due only on configured weekdays', () => {
    const h = makeHabit({ frequency: 'weekdays', weekdays: [1, 2, 3, 4, 5] });
    expect(isDueOn(h, TUE)).toBe(true);
    expect(isDueOn(h, SUN)).toBe(false);
  });

  it('weekly habits are due any day', () => {
    expect(isDueOn(makeHabit({ frequency: 'weekly' }), SUN)).toBe(true);
  });

  it('archived habits are never due', () => {
    const h = makeHabit({ archived_at: '2026-06-01T00:00:00Z' });
    expect(isDueOn(h, TUE)).toBe(false);
  });
});

describe('dueHabitsForDay', () => {
  it('returns only habits scheduled that day', () => {
    const daily = makeHabit({ id: 'a', frequency: 'daily' });
    const weekend = makeHabit({ id: 'b', frequency: 'weekdays', weekdays: [0, 6] });
    expect(dueHabitsForDay([daily, weekend], TUE).map((h) => h.id)).toEqual(['a']);
  });
});

describe('dayProgress', () => {
  it('counts completed of due habits', () => {
    const habits = [makeHabit({ id: 'a' }), makeHabit({ id: 'b' }), makeHabit({ id: 'c' })];
    const p = dayProgress(habits, TUE, new Set(['a', 'b']));
    expect(p).toEqual({ done: 2, total: 3, ratio: 2 / 3 });
  });

  it('treats an empty garden as full', () => {
    expect(dayProgress([], TUE, new Set())).toEqual({ done: 0, total: 0, ratio: 1 });
  });
});

describe('weeklyProgress', () => {
  it('reports target and whether met', () => {
    const h = makeHabit({ frequency: 'weekly', target_per_week: 3 });
    expect(weeklyProgress(h, 2)).toEqual({ done: 2, target: 3, met: false });
    expect(weeklyProgress(h, 3)).toEqual({ done: 3, target: 3, met: true });
  });
});
