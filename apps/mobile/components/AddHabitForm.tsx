import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { HabitInput } from '@habitseed/core';
import { colors, habitPalette } from '@habitseed/design';
import { createHabit } from '@/lib/data';

const SEED_EMOJIS = ['🌱', '💧', '📚', '🏃', '🧘', '🍎', '😴', '✍️', '🎸', '🧹'];

const WEEKDAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

const FREQUENCIES = ['daily', 'weekdays', 'weekly'] as const;
type Frequency = (typeof FREQUENCIES)[number];

interface Props {
  userId: string;
  /** Called after a habit is created so the dashboard can refresh. */
  onCreated: () => void;
}

/** Mobile "plant a new seed" form — mirrors the web AddHabitForm. */
export function AddHabitForm({ userId, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🌱');
  const [color, setColor] = useState<string>(habitPalette[0]);
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [targetPerWeek, setTargetPerWeek] = useState(3);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');

  function reset() {
    setName('');
    setEmoji('🌱');
    setColor(habitPalette[0]);
    setFrequency('daily');
    setWeekdays([]);
    setTargetPerWeek(3);
    setReminderEnabled(false);
    setReminderTime('09:00');
    setError(null);
  }

  function toggleWeekday(value: number) {
    setWeekdays((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value],
    );
  }

  async function onSubmit() {
    setSaving(true);
    setError(null);
    const raw: Partial<HabitInput> = {
      name,
      emoji,
      color,
      frequency,
      weekdays: frequency === 'weekdays' ? weekdays : [],
      target_per_week: frequency === 'weekly' ? targetPerWeek : 1,
      reminder_enabled: reminderEnabled,
      reminder_time: reminderEnabled ? reminderTime : null,
    };
    try {
      const result = await createHabit(userId, raw);
      if (result.error) {
        setError(result.error);
        return;
      }
      reset();
      setOpen(false);
      onCreated();
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <Pressable style={styles.addButton} onPress={() => setOpen(true)}>
        <Text style={styles.addButtonText}>🌱 Plant a new seed</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.form}>
      <View style={styles.row}>
        <View style={styles.emojiPicker}>
          {SEED_EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={[styles.emojiOption, emoji === e && styles.emojiOptionActive]}
            >
              <Text style={styles.emojiText}>{e}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g. Drink water"
        placeholderTextColor={colors.bark[400]}
        maxLength={60}
        style={styles.input}
      />

      <View style={styles.colorRow}>
        {habitPalette.map((c) => (
          <Pressable
            key={c}
            onPress={() => setColor(c)}
            style={[
              styles.swatch,
              { backgroundColor: c },
              color === c && styles.swatchActive,
            ]}
          />
        ))}
      </View>

      <Text style={styles.label}>Repeat</Text>
      <View style={styles.segmented}>
        {FREQUENCIES.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFrequency(f)}
            style={[styles.segment, frequency === f && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, frequency === f && styles.segmentTextActive]}>
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      {frequency === 'weekdays' && (
        <View style={styles.weekdayRow}>
          {WEEKDAYS.map((d) => {
            const active = weekdays.includes(d.value);
            return (
              <Pressable
                key={d.value}
                onPress={() => toggleWeekday(d.value)}
                style={[styles.weekday, active && styles.weekdayActive]}
              >
                <Text style={[styles.weekdayText, active && styles.weekdayTextActive]}>
                  {d.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {frequency === 'weekly' && (
        <View style={styles.row}>
          <Text style={styles.label}>Times per week</Text>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => setTargetPerWeek((n) => Math.max(1, n - 1))}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>−</Text>
            </Pressable>
            <Text style={styles.stepperValue}>{targetPerWeek}</Text>
            <Pressable
              onPress={() => setTargetPerWeek((n) => Math.min(7, n + 1))}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>+</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.reminderRow}>
        <Switch
          value={reminderEnabled}
          onValueChange={setReminderEnabled}
          trackColor={{ true: colors.seed[500] }}
        />
        <Text style={styles.label}>Remind me at</Text>
        <TextInput
          value={reminderTime}
          onChangeText={setReminderTime}
          editable={reminderEnabled}
          placeholder="09:00"
          placeholderTextColor={colors.bark[400]}
          maxLength={5}
          keyboardType="numbers-and-punctuation"
          style={[styles.timeInput, !reminderEnabled && styles.timeInputDisabled]}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.actions}>
        <Pressable
          onPress={onSubmit}
          disabled={saving}
          style={[styles.primary, saving && styles.primaryDisabled]}
        >
          <Text style={styles.primaryText}>{saving ? 'Planting…' : 'Plant it'}</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            reset();
            setOpen(false);
          }}
          style={styles.secondary}
        >
          <Text style={styles.secondaryText}>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    borderWidth: 2,
    borderColor: colors.seed[300],
    borderStyle: 'dashed',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    backgroundColor: '#ffffff66',
    marginBottom: 12,
  },
  addButtonText: { color: colors.seed[800], fontWeight: '600', fontSize: 15 },
  form: {
    backgroundColor: '#ffffffcc',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.seed[200],
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  emojiPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  emojiOption: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.seed[200],
  },
  emojiOptionActive: { borderColor: colors.seed[500], backgroundColor: colors.seed[50] },
  emojiText: { fontSize: 20 },
  input: {
    borderWidth: 1,
    borderColor: colors.seed[200],
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.bark[900],
    backgroundColor: '#fff',
  },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  swatchActive: { borderWidth: 2, borderColor: colors.bark[700] },
  label: { fontSize: 14, fontWeight: '500', color: colors.bark[700] },
  segmented: { flexDirection: 'row', gap: 8 },
  segment: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.seed[200],
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  segmentActive: { borderColor: colors.seed[500], backgroundColor: colors.seed[50] },
  segmentText: { color: colors.bark[400], textTransform: 'capitalize' },
  segmentTextActive: { color: colors.seed[800], fontWeight: '600' },
  weekdayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  weekday: {
    borderWidth: 1,
    borderColor: colors.seed[200],
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  weekdayActive: { borderColor: colors.seed[500], backgroundColor: colors.seed[100] },
  weekdayText: { fontSize: 12, color: colors.bark[400] },
  weekdayTextActive: { color: colors.seed[800], fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepperBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.seed[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: { fontSize: 18, color: colors.seed[800], fontWeight: '700' },
  stepperValue: { fontSize: 16, fontWeight: '700', color: colors.bark[900], minWidth: 16, textAlign: 'center' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timeInput: {
    borderWidth: 1,
    borderColor: colors.seed[200],
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
    color: colors.bark[900],
    backgroundColor: '#fff',
    minWidth: 64,
    textAlign: 'center',
  },
  timeInputDisabled: { opacity: 0.4 },
  error: { color: '#e03131', fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8 },
  primary: {
    flex: 1,
    backgroundColor: colors.seed[700],
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryDisabled: { opacity: 0.6 },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondary: {
    borderWidth: 1,
    borderColor: colors.seed[200],
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  secondaryText: { color: colors.bark[400], fontWeight: '500' },
});
