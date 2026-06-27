import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dayProgress, isDueOn, plantStage, todayISO } from '@habitseed/core';
import { colors } from '@habitseed/design';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/lib/useSession';
import {
  archiveHabit,
  loadHabitViews,
  toggleHabit,
  type HabitView,
} from '@/lib/data';
import { registerPushToken, syncHabitReminders } from '@/lib/notifications';
import { AddHabitForm } from '@/components/AddHabitForm';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const userId = session?.user.id ?? '';
  const today = todayISO();

  const [views, setViews] = useState<HabitView[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const next = await loadHabitViews();
      setViews(next);
      await syncHabitReminders(next.map((v) => v.habit));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      void refresh();
      void registerPushToken(userId);
    }
  }, [userId, refresh]);

  async function onToggle(view: HabitView) {
    setBusyId(view.habit.id);
    try {
      await toggleHabit(view.habit.id, userId);
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  function onArchive(view: HabitView) {
    Alert.alert('Remove habit', `Archive "${view.habit.name}"? Its history is kept.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Archive',
        style: 'destructive',
        onPress: async () => {
          await archiveHabit(view.habit.id);
          await refresh();
        },
      },
    ]);
  }

  const completedIds = new Set(views.filter((v) => v.completedToday).map((v) => v.habit.id));
  const progress = dayProgress(
    views.map((v) => v.habit),
    today,
    completedIds,
  );
  const remaining = progress.total - progress.done;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 48 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>🌱 HabitSeed</Text>
        <Pressable onPress={() => supabase.auth.signOut()}>
          <Text style={styles.signout}>Sign out</Text>
        </Pressable>
      </View>

      <View style={styles.summary}>
        <Text style={styles.ratio}>
          {progress.done}/{progress.total}
        </Text>
        <Text style={styles.summaryLabel}>
          {progress.total === 0
            ? 'Plant your first seed.'
            : remaining === 0
              ? 'Your whole garden is watered today! 🌳'
              : `${remaining} still need watering today.`}
        </Text>
        <View style={styles.gardenRow}>
          {views.map((v) => (
            <Text
              key={v.habit.id}
              style={[styles.gardenPlant, !v.completedToday && styles.gardenPlantDim]}
            >
              {plantStage(v.streak).stage.emoji}
            </Text>
          ))}
        </View>
      </View>

      <AddHabitForm userId={userId} onCreated={refresh} />

      {views.map((v) => {
        const stage = plantStage(v.streak).stage;
        const due = isDueOn(v.habit, today);
        return (
          <Pressable
            key={v.habit.id}
            onLongPress={() => onArchive(v)}
            style={[styles.card, { borderColor: `${v.habit.color}44` }]}
          >
            <Text style={styles.cardEmoji}>{stage.emoji}</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardName}>{v.habit.name}</Text>
              <Text style={styles.cardMeta}>
                {v.streak > 0 ? `🔥 ${v.streak}-day streak · ${stage.label}` : stage.label}
                {!due ? ' · not today' : ''}
              </Text>
            </View>
            <Pressable
              onPress={() => onToggle(v)}
              disabled={busyId === v.habit.id}
              style={[styles.check, v.completedToday && styles.checkDone]}
            >
              <Text style={styles.checkMark}>{v.completedToday ? '✓' : ''}</Text>
            </Pressable>
          </Pressable>
        );
      })}

      {views.length === 0 && !refreshing && (
        <Text style={styles.empty}>
          No habits yet. Plant your first seed above 🌱
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.seed[50] },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  brand: { fontSize: 18, fontWeight: '700', color: colors.seed[900] },
  signout: { color: colors.bark[400], fontSize: 14 },
  summary: {
    backgroundColor: '#ffffffcc',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.seed[200],
  },
  ratio: { fontSize: 40, fontWeight: '800', color: colors.seed[800] },
  summaryLabel: { color: colors.bark[400], marginTop: 4, textAlign: 'center' },
  gardenRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 12, gap: 4 },
  gardenPlant: { fontSize: 24 },
  gardenPlantDim: { opacity: 0.35 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffffcc',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardEmoji: { fontSize: 30, marginRight: 12 },
  cardBody: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '700', color: colors.bark[900] },
  cardMeta: { fontSize: 12, color: colors.bark[400], marginTop: 2 },
  check: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.seed[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.seed[600], borderColor: colors.seed[600] },
  checkMark: { color: '#fff', fontSize: 18, fontWeight: '800' },
  empty: { textAlign: 'center', color: colors.bark[400], marginTop: 32 },
});
