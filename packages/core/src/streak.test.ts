import { describe, expect, it } from 'vitest';
import { currentStreak, longestStreak } from './streak';
import { makeHabit } from './_fixtures';

const TODAY = '2026-06-16'; // Tuesday

describe('currentStreak — daily', () => {
  const habit = makeHabit({ frequency: 'daily' });

  it('is 0 with no completions', () => {
    expect(currentStreak(habit, [], TODAY)).toBe(0);
  });

  it('counts consecutive days including today', () => {
    expect(currentStreak(habit, ['2026-06-14', '2026-06-15', '2026-06-16'], TODAY)).toBe(3);
  });

  it('gives today grace when not yet completed', () => {
    expect(currentStreak(habit, ['2026-06-14', '2026-06-15'], TODAY)).toBe(2);
  });

  it('breaks on a gap', () => {
    expect(currentStreak(habit, ['2026-06-13', '2026-06-15', '2026-06-16'], TODAY)).toBe(2);
  });
});

describe('currentStreak — weekdays', () => {
  const habit = makeHabit({ frequency: 'weekdays', weekdays: [1, 2, 3, 4, 5] });

  it('skips non-due weekend days without breaking', () => {
    // Completed Thu 06-11 and Fri 06-12; today Sat 06-13 (not due).
    expect(currentStreak(habit, ['2026-06-11', '2026-06-12'], '2026-06-13')).toBe(2);
  });

  it('breaks when a due weekday was missed', () => {
    // Mon 06-15, Tue 06-16 done; Fri 06-12 (due) missing -> streak 2.
    expect(currentStreak(habit, ['2026-06-15', '2026-06-16'], TODAY)).toBe(2);
  });
});

describe('currentStreak — weekly', () => {
  const habit = makeHabit({ frequency: 'weekly', target_per_week: 3 });

  it('counts weeks meeting the target, with current-week grace', () => {
    // Week of 06-08 met (3 completions); current week of 06-15 has only 1.
    const done = ['2026-06-09', '2026-06-10', '2026-06-11', '2026-06-16'];
    expect(currentStreak(habit, done, TODAY)).toBe(1);
  });

  it('counts the current week once met', () => {
    const done = [
      '2026-06-09',
      '2026-06-10',
      '2026-06-11', // week of 06-08
      '2026-06-15',
      '2026-06-16',
      '2026-06-17', // week of 06-15
    ];
    expect(currentStreak(habit, done, TODAY)).toBe(2);
  });
});

describe('longestStreak', () => {
  it('finds the longest run of completed due days', () => {
    const habit = makeHabit({ frequency: 'daily' });
    const done = [
      '2026-06-10',
      '2026-06-11',
      '2026-06-12', // run of 3
      '2026-06-14',
      '2026-06-15',
      '2026-06-16', // run of 3 (current)
    ];
    expect(longestStreak(habit, done, TODAY)).toBe(3);
  });
});
