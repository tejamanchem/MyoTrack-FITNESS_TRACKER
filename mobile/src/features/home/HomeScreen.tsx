import React, { useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Flame, Play, RefreshCw, TrendingDown, X } from 'lucide-react-native';
import { KpiRing } from '../../components/KpiRing';
import { MyoTrackLogo } from '../../components/MyoTrackLogo';
import { RestTimer } from '../../components/RestTimer';
import { Skeleton } from '../../components/Skeleton';
import { WeeklyChart } from '../../components/WeeklyChart';
import { useScheduleWeek, useSyncHealth, useTelemetrySummary, useWeightTrend } from '../../hooks/useQueries';
import { readDailyHealthSnapshot } from '../../services/healthAdapter';
import { useAuthStore } from '../../store/useAuthStore';
import { api } from '../../api/endpoints';
import { colors, fonts, radius, tabular } from '../../theme/tokens';

export function HomeScreen({ onOpenProgress }: { onOpenProgress: () => void }) {
  const user = useAuthStore((s) => s.user);
  const offlinePending = useAuthStore((s) => s.offlinePendingCount);
  const telemetry = useTelemetrySummary();
  const schedule = useScheduleWeek();
  const weight = useWeightTrend();
  const syncHealth = useSyncHealth();
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [completedSets, setCompletedSets] = useState<Record<string, boolean>>({});
  const [restSec, setRestSec] = useState(0);

  const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
  const todayPlan = schedule.data?.plan.days.find((d) => d.dayOfWeek === todayIdx);

  const handleSync = async () => {
    try {
      const snap = await readDailyHealthSnapshot();
      await syncHealth.mutateAsync(snap);
      Alert.alert('Synced', `Imported ${snap.walkKm} km walk & ${snap.activeCalories} kcal from ${snap.source}.`);
    } catch {
      Alert.alert('Sync unavailable', 'Could not reach API. Cached metrics remain visible.');
    }
  };

  const handleCompleteWorkout = async () => {
    if (!todayPlan) return;
    try {
      const session = await api.startWorkoutSession(todayPlan.focusLabel);
      await api.completeWorkoutSession(session.id, {
        durationSec: 2700,
        caloriesBurn: 280,
      });
      setWorkoutOpen(false);
      setCompletedSets({});
      telemetry.refetch();
      Alert.alert('Workout Complete', 'Logged to your history & published workout.completed!');
    } catch {
      Alert.alert('Saved Offline', 'Will auto-sync once gym connectivity returns.');
      setWorkoutOpen(false);
    }
  };

  const data = telemetry.data;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={telemetry.isRefetching}
          onRefresh={() => {
            telemetry.refetch();
            schedule.refetch();
            weight.refetch();
          }}
          tintColor={colors.lime}
        />
      }
    >
      <View style={styles.header}>
        <View style={{ gap: 2 }}>
          <View style={styles.brandRow}>
            <MyoTrackLogo size={24} />
            <Text style={styles.brandTxt}>
              Myo<Text style={{ color: colors.lime }}>Track</Text>
            </Text>
          </View>
          <Text style={styles.title}>Hey, {user?.name ?? 'Athlete'}</Text>
        </View>
        <Pressable style={styles.syncPill} onPress={handleSync} disabled={syncHealth.isPending}>
          <RefreshCw size={13} color={colors.cyan} />
          <Text style={styles.syncTxt}>{syncHealth.isPending ? 'Syncing' : 'Sync Health'}</Text>
        </Pressable>
      </View>

      <View style={styles.badges}>
        <View style={styles.streakPill}>
          <Flame size={13} color={colors.lime} />
          <Text style={[styles.streakTxt, tabular]}>{data?.streakDays ?? user?.streakDays ?? 0}-day streak</Text>
        </View>
        {offlinePending > 0 && (
          <View style={styles.offlinePill}>
            <Text style={styles.offlineTxt}>{offlinePending} queued offline</Text>
          </View>
        )}
      </View>

      {telemetry.isLoading && !data ? (
        <View style={styles.ringsRow}>
          <Skeleton height={132} radius={16} />
        </View>
      ) : (
        <View style={styles.ringsRow}>
          <KpiRing label="Walked" value={data?.today.walked.value ?? 5.2} goal={data?.today.walked.goal ?? 8} unit="km" color={colors.cyan} decimals={1} />
          <KpiRing label="Ran" value={data?.today.ran.value ?? 3.1} goal={data?.today.ran.goal ?? 5} unit="km" color={colors.cyan} decimals={1} />
          <KpiRing label="Burned" value={data?.today.calories.value ?? 640} goal={data?.today.calories.goal ?? 850} unit="kcal" color={colors.amber} />
        </View>
      )}

      {data?.weekly && <WeeklyChart data={data.weekly} />}

      <View style={styles.hero}>
        <Text style={styles.heroTag}>TODAY'S WORKOUT</Text>
        <Text style={styles.heroTitle}>{todayPlan?.focusLabel ?? 'Push Day: Chest & Triceps'}</Text>
        <Text style={styles.heroSub}>
          {todayPlan?.exercises.length ?? 0} exercises · ~{Math.max(30, (todayPlan?.exercises.length ?? 4) * 10)} min
        </Text>
        <Pressable style={styles.heroBtn} onPress={() => setWorkoutOpen(true)}>
          <Play size={15} color={colors.bg} fill={colors.bg} />
          <Text style={styles.heroBtnTxt}>Start Workout</Text>
        </Pressable>
      </View>

      <Pressable style={styles.bpCard} onPress={onOpenProgress}>
        <View>
          <Text style={styles.bpLbl}>Body Progress</Text>
          <View style={styles.bpRow}>
            <Text style={[styles.bpVal, tabular]}>
              {(weight.data?.latestKg ?? user?.currentWeightKg ?? 74.2).toFixed(1)} kg
            </Text>
            <View style={styles.deltaPill}>
              <TrendingDown size={12} color={colors.emerald} />
              <Text style={[styles.deltaTxt, tabular]}>
                {(weight.data?.weeklyDeltaKg ?? -0.6).toFixed(1)} kg vs last wk
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.bpLink}>Open →</Text>
      </Pressable>

      <Modal visible={workoutOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{todayPlan?.focusLabel ?? 'Live Workout'}</Text>
              <Pressable onPress={() => setWorkoutOpen(false)}>
                <X size={22} color={colors.textSoft} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 24 }}>
              {restSec > 0 && <RestTimer key={restSec} initialSeconds={restSec} onFinish={() => setRestSec(0)} />}
              {(todayPlan?.exercises ?? []).map((pe) => (
                <View key={pe.id} style={styles.exCard}>
                  <Text style={styles.exName}>{pe.exercise.name}</Text>
                  <Text style={styles.exMeta}>
                    {pe.sets} sets × {pe.reps} · {pe.restSec}s rest
                  </Text>
                  <View style={styles.setRow}>
                    {Array.from({ length: pe.sets }).map((_, idx) => {
                      const k = `${pe.id}-${idx}`;
                      const done = !!completedSets[k];
                      return (
                        <Pressable
                          key={k}
                          style={[styles.setBtn, done && styles.setBtnDone]}
                          onPress={() => {
                            setCompletedSets((prev) => ({ ...prev, [k]: !prev[k] }));
                            if (!done) setRestSec(pe.restSec || 60);
                          }}
                        >
                          <Text style={[styles.setTxt, done && { color: colors.bg }]}>Set {idx + 1}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
              <Pressable style={styles.heroBtn} onPress={handleCompleteWorkout}>
                <Text style={styles.heroBtnTxt}>Complete Workout</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandTxt: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 13 },
  title: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 25, letterSpacing: -0.5 },
  syncPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  syncTxt: { color: colors.textSoft, fontFamily: fonts.semiBold, fontSize: 12 },
  badges: { flexDirection: 'row', gap: 8 },
  streakPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  streakTxt: { color: colors.lime, fontFamily: fonts.bold, fontSize: 12 },
  offlinePill: { backgroundColor: colors.amberDim, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  offlineTxt: { color: colors.amber, fontFamily: fonts.bold, fontSize: 11 },
  ringsRow: { flexDirection: 'row', gap: 10 },
  hero: { backgroundColor: '#151B24', borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 18, padding: 18, gap: 6 },
  heroTag: { color: colors.lime, fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1 },
  heroTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 20 },
  heroSub: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12.5, marginBottom: 8 },
  heroBtn: { backgroundColor: colors.lime, borderRadius: 12, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  heroBtnTxt: { color: colors.bg, fontFamily: fonts.extraBold, fontSize: 14 },
  bpCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bpLbl: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  bpRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  bpVal: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 24 },
  deltaPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(52,211,153,0.14)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  deltaTxt: { color: colors.emerald, fontFamily: fonts.bold, fontSize: 11 },
  bpLink: { color: colors.lime, fontFamily: fonts.bold, fontSize: 13 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', padding: 18, borderTopWidth: 1, borderColor: colors.borderBright },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sheetTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 18 },
  exCard: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, gap: 6 },
  exName: { color: colors.text, fontFamily: fonts.bold, fontSize: 14 },
  exMeta: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  setRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  setBtn: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  setBtnDone: { backgroundColor: colors.lime, borderColor: colors.lime },
  setTxt: { color: colors.textSoft, fontFamily: fonts.bold, fontSize: 11.5 },
});
