import { z } from 'zod';

/** Shared habit form schema used by both web and mobile create/edit forms. */
export const habitInputSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(60),
    emoji: z.string().trim().min(1).max(8).default('🌱'),
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #2f9e44')
      .default('#2f9e44'),
    frequency: z.enum(['daily', 'weekdays', 'weekly']),
    weekdays: z.array(z.number().int().min(0).max(6)).default([]),
    target_per_week: z.number().int().min(1).max(7).default(1),
    reminder_time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm')
      .nullable()
      .default(null),
    reminder_enabled: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.frequency === 'weekdays' && data.weekdays.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Pick at least one weekday',
        path: ['weekdays'],
      });
    }
    if (data.reminder_enabled && !data.reminder_time) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Set a reminder time',
        path: ['reminder_time'],
      });
    }
  });

export type HabitInput = z.infer<typeof habitInputSchema>;
