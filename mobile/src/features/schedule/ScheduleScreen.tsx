import React, { useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react-native';
import { useExercises, useGenerateAutoPlan, useScheduleWeek, useUpdateScheduleDay } from '../../hooks/useQueries';
import { colors, fonts, radius, tabular } from '../../theme/tokens';
import { SplitType } from '../../types/api';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TEMPLATES: Array<{ id: SplitType; name: string; meta: string; desc: string }> = [
  { id: 'beginner_full_body', name: 'Beginner Full Body', meta: '3 days / wk · ~45 min', desc: 'Balanced compound lifts Mon/Wed/Fri with generous recovery.' },
  { id: 'ppl', name: 'Push-Pull-Legs', meta: '6 days / wk · ~55 min', desc: 'Classic hypertrophy split hitting every muscle group twice weekly.' },
  { id: 'upper_lower', name: 'Upper / Lower', meta: '4 days / wk · ~60 min', desc: 'High strength return with 3 full recovery days.' },
  { id: 'advanced_split', name: 'Advanced Split', meta: '5 days / wk · ~70 min', desc: 'Specialization split for chest, back, legs, delts, and arms.' },
];

export function ScheduleScreen() {
  const [mode, setMode] = useState<'manual' | 'auto'>('manual');
  const [selectedDay, setSelectedDay] = useState(0);
  const [addOpen, setAddOpen] = useState(false);

  const schedule = useScheduleWeek();
  const catalog = useExercises();
  const updateDay = useUpdateScheduleDay();
  const generate = useGenerateAutoPlan();

  const plan = schedule.data?.plan;
  const day = plan?.days.find((d) => d.dayOfWeek === selectedDay);

  const commitDay = async (exercises: Array<{ exerciseId: string; sets: number; reps: string; restSec: number }>) => {
    if (!day) return;
    await updateDay.mutateAsync({
      dayOfWeek: selectedDay,
      focusLabel: day.focusLabel,
      isRest: exercises.length === 0,
      exercises: exercises.map((e, orderIndex) => ({ ...e, orderIndex })),
    });
  };

  const moveExercise = async (idx: number, dir: -1 | 1) => {
    if (!day) return;
    const list = day.exercises.map((pe) => ({ exerciseId: pe.exerciseId, sets: pe.sets, reps: pe.reps, restSec: pe.restSec }));
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    await commitDay(list);
  };

  const deleteExercise = async (idx: number) => {
    if (!day) return;
    const list = day.exercises
      .filter((_, i) => i !== idx)
      .map((pe) => ({ exerciseId: pe.exerciseId, sets: pe.sets, reps: pe.reps, restSec: pe.restSec }));
    await commitDay(list);
  };

  const addExercise = async (exerciseId: string) => {
    if (!day) return;
    const list = day.exercises.map((pe) => ({ exerciseId: pe.exerciseId, sets: pe.sets, reps: pe.reps, restSec: pe.restSec }));
    list.push({ exerciseId, sets: 3, reps: '10-12', restSec: 75 });
    await commitDay(list);
    setAddOpen(false);
  };

  const applyTemplate = async (splitType: SplitType, name: string) => {
    try {
      await generate.mutateAsync(splitType);
      setMode('manual');
      setSelectedDay(0);
      Alert.alert('Plan Applied', `Populated Mon–Sun with ${name}.`);
    } catch {
      Alert.alert('Error', 'Could not generate plan.');
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={schedule.isRefetching} onRefresh={schedule.refetch} tintColor={colors.lime} />}
    >
      <Text style={styles.title}>Schedule</Text>

      <View style={styles.seg}>
        <Pressable style={[styles.segBtn, mode === 'manual' && styles.segActive]} onPress={() => setMode('manual')}>
          <Text style={[styles.segTxt, mode === 'manual' && styles.segTxtActive]}>Manual</Text>
        </Pressable>
        <Pressable style={[styles.segBtn, mode === 'auto' && styles.segActive]} onPress={() => setMode('auto')}>
          <Text style={[styles.segTxt, mode === 'auto' && styles.segTxtActive]}>Auto Plan</Text>
        </Pressable>
      </View>

      {mode === 'manual' ? (
        <>
          <View style={styles.dayStrip}>
            {DAYS.map((label, i) => {
              const active = i === selectedDay;
              return (
                <Pressable key={label} style={[styles.dayPill, active && styles.dayPillActive]} onPress={() => setSelectedDay(i)}>
                  <Text style={[styles.dayTxt, active && { color: colors.bg }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.dayCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.daySub}>{DAYS[selectedDay]} · {day?.isRest ? 'Recovery' : 'Training'}</Text>
              <Text style={styles.dayFocus}>{day?.focusLabel ?? 'Loading...'}</Text>
            </View>
            <Pressable style={styles.addBtn} onPress={() => setAddOpen(true)}>
              <Plus size={14} color={colors.bg} />
              <Text style={styles.addTxt}>Add</Text>
            </Pressable>
          </View>

          {(day?.exercises ?? []).length === 0 ? (
            <View style={styles.empty}><Text style={styles.emptyTxt}>Rest day — tap "+ Add" to schedule exercises.</Text></View>
          ) : (
            day!.exercises.map((pe, idx) => (
              <View key={pe.id} style={styles.exRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exName}>{pe.exercise.name}</Text>
                  <Text style={[styles.exMeta, tabular]}>
                    {pe.exercise.primaryMuscle?.name ?? 'Muscle'} · {pe.sets} × {pe.reps} · {pe.restSec}s rest
                  </Text>
                </View>
                <Pressable style={styles.icBtn} onPress={() => moveExercise(idx, -1)} disabled={idx === 0}>
                  <ArrowUp size={15} color={idx === 0 ? colors.dim : colors.textSoft} />
                </Pressable>
                <Pressable style={styles.icBtn} onPress={() => moveExercise(idx, 1)} disabled={idx === day!.exercises.length - 1}>
                  <ArrowDown size={15} color={idx === day!.exercises.length - 1 ? colors.dim : colors.textSoft} />
                </Pressable>
                <Pressable style={styles.icBtn} onPress={() => deleteExercise(idx)}>
                  <Trash2 size={15} color={colors.coral} />
                </Pressable>
              </View>
            ))
          )}
        </>
      ) : (
        <View style={{ gap: 12 }}>
          {TEMPLATES.map((tpl) => {
            const selected = plan?.splitType === tpl.id;
            return (
              <Pressable key={tpl.id} style={[styles.planCard, selected && styles.planSelected]} onPress={() => applyTemplate(tpl.id, tpl.name)}>
                <View style={styles.planTop}>
                  <Text style={styles.planName}>{tpl.name}</Text>
                  <Text style={styles.planMeta}>{selected ? 'ACTIVE' : tpl.meta}</Text>
                </View>
                <Text style={styles.planDesc}>{tpl.desc}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <Modal visible={addOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Add Exercise · {DAYS[selectedDay]}</Text>
              <Pressable onPress={() => setAddOpen(false)}><X size={22} color={colors.textSoft} /></Pressable>
            </View>
            <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 24 }}>
              {(catalog.data ?? []).map((ex) => (
                <Pressable key={ex.id} style={styles.pickRow} onPress={() => addExercise(ex.id)}>
                  <View>
                    <Text style={styles.exName}>{ex.name}</Text>
                    <Text style={styles.exMeta}>{ex.primaryMuscle?.name} · {ex.equipment}</Text>
                  </View>
                  <Text style={styles.pickAdd}>+ Add</Text>
                </Pressable>
              ))}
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
  title: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 25 },
  seg: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: colors.border },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segActive: { backgroundColor: colors.lime },
  segTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 13 },
  segTxtActive: { color: colors.bg, fontFamily: fonts.bold },
  dayStrip: { flexDirection: 'row', gap: 5 },
  dayPill: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingVertical: 10, alignItems: 'center' },
  dayPillActive: { backgroundColor: colors.lime, borderColor: colors.lime },
  dayTxt: { color: colors.textSoft, fontFamily: fonts.bold, fontSize: 11.5 },
  dayCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, gap: 10 },
  daySub: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11.5 },
  dayFocus: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 17, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.lime, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  addTxt: { color: colors.bg, fontFamily: fonts.bold, fontSize: 12 },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 },
  exName: { color: colors.text, fontFamily: fonts.bold, fontSize: 14 },
  exMeta: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11.5, marginTop: 2 },
  icBtn: { width: 30, height: 30, borderRadius: 8, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  empty: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 26, alignItems: 'center' },
  emptyTxt: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13 },
  planCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 16, gap: 6 },
  planSelected: { borderColor: colors.lime },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 16 },
  planMeta: { color: colors.lime, fontFamily: fonts.bold, fontSize: 11 },
  planDesc: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', padding: 18 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 17 },
  pickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12 },
  pickAdd: { color: colors.lime, fontFamily: fonts.bold, fontSize: 12.5 },
});
