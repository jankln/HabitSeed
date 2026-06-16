import { describe, expect, it } from 'vitest';
import { habitInputSchema } from './validation';

describe('habitInputSchema', () => {
  it('accepts a valid daily habit and applies defaults', () => {
    const result = habitInputSchema.parse({ name: 'Read', frequency: 'daily' });
    expect(result.emoji).toBe('🌱');
    expect(result.color).toBe('#2f9e44');
    expect(result.reminder_enabled).toBe(false);
  });

  it('trims and rejects empty names', () => {
    expect(habitInputSchema.safeParse({ name: '   ', frequency: 'daily' }).success).toBe(false);
  });

  it('requires at least one weekday for weekday habits', () => {
    const res = habitInputSchema.safeParse({ name: 'Gym', frequency: 'weekdays', weekdays: [] });
    expect(res.success).toBe(false);
  });

  it('requires a time when a reminder is enabled', () => {
    const res = habitInputSchema.safeParse({
      name: 'Meditate',
      frequency: 'daily',
      reminder_enabled: true,
    });
    expect(res.success).toBe(false);
  });

  it('rejects bad colors and times', () => {
    expect(
      habitInputSchema.safeParse({ name: 'x', frequency: 'daily', color: 'green' }).success,
    ).toBe(false);
    expect(
      habitInputSchema.safeParse({ name: 'x', frequency: 'daily', reminder_time: '25:00' }).success,
    ).toBe(false);
  });
});
