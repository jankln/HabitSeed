import { describe, expect, it } from 'vitest';
import {
  addDays,
  dayOfWeek,
  diffDays,
  formatISODate,
  isISODate,
  parseISODate,
  todayISO,
  weekStartMonday,
} from './date';

describe('date helpers', () => {
  it('validates ISODate strings', () => {
    expect(isISODate('2026-06-16')).toBe(true);
    expect(isISODate('2026-6-16')).toBe(false);
    expect(isISODate('not-a-date')).toBe(false);
  });

  it('parses and formats round-trip', () => {
    expect(formatISODate(parseISODate('2026-06-16'))).toBe('2026-06-16');
  });

  it('throws on invalid input', () => {
    expect(() => parseISODate('2026/06/16')).toThrow();
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-06-16', 1)).toBe('2026-06-17');
    expect(addDays('2026-06-30', 1)).toBe('2026-07-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29'); // leap year
  });

  it('is DST-safe (adding 1 day across a spring-forward boundary)', () => {
    // Europe DST change 2026-03-29; UTC arithmetic must not drift.
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
  });

  it('computes day of week (0 = Sunday)', () => {
    expect(dayOfWeek('2026-06-14')).toBe(0); // Sunday
    expect(dayOfWeek('2026-06-15')).toBe(1); // Monday
    expect(dayOfWeek('2026-06-16')).toBe(2); // Tuesday
  });

  it('computes day differences', () => {
    expect(diffDays('2026-06-16', '2026-06-10')).toBe(6);
    expect(diffDays('2026-06-10', '2026-06-16')).toBe(-6);
  });

  it('finds the Monday that starts the week', () => {
    expect(weekStartMonday('2026-06-16')).toBe('2026-06-15'); // Tue -> Mon
    expect(weekStartMonday('2026-06-15')).toBe('2026-06-15'); // Mon -> Mon
    expect(weekStartMonday('2026-06-14')).toBe('2026-06-08'); // Sun -> prev Mon
  });

  it('returns today in local calendar', () => {
    const fixed = new Date(2026, 5, 16, 23, 30); // local June 16
    expect(todayISO(fixed)).toBe('2026-06-16');
  });
});
