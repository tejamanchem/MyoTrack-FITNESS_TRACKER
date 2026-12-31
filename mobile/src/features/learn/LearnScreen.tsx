import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { ChevronRight, X } from 'lucide-react-native';
import { MuscleDiagram } from '../../components/MuscleDiagram';
import { useExercises, useMuscles } from '../../hooks/useQueries';
import { colors, fonts, radius } from '../../theme/tokens';
import { ExerciseItem } from '../../types/api';

function DemoPlayer({ url }: { url: string | null }) {
  const player = useVideoPlayer(url ?? '', (p) => {
    p.loop = true;
    p.muted = true;
    if (url) p.play();
  });

  if (!url) {
    return (
      <View style={styles.demoFallback}>
        <Text style={styles.demoBadge}>MP4 / LOOP PREVIEW</Text>
      </View>
    );
  }

  return (
    <View style={styles.demoWrap}>
      <VideoView player={player} style={{ width: '100%', height: 190 }} nativeControls={false} contentFit="contain" />
      <View style={styles.demoPill}><Text style={styles.demoBadge}>MP4 / LOOP PREVIEW</Text></View>
    </View>
  );
}

export function LearnScreen() {
  const muscles = useMuscles();
  const [selectedSlug, setSelectedSlug] = useState('chest');
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [detail, setDetail] = useState<ExerciseItem | null>(null);

  const selectedGroup = muscles.data?.find((m) => m.slug === selectedSlug);
  const exercises = useExercises(selectedSlug);

  const pickMuscle = (slug: string) => {
    setSelectedSlug(slug);
    const grp = muscles.data?.find((m) => m.slug === slug);
    if (grp) setSide(grp.defaultSide);
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Learn</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {(muscles.data ?? []).map((m) => {
          const active = m.slug === selectedSlug;
          return (
            <Pressable key={m.id} style={[styles.chip, active && styles.chipActive]} onPress={() => pickMuscle(m.slug)}>
              <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{m.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View>
            <Text style={styles.cardTitle}>{selectedGroup?.name ?? 'Chest'} Anatomy</Text>
            <Text style={styles.sub}>Tap muscle regions to explore</Text>
          </View>
          <View style={styles.seg}>
            <Pressable style={[styles.segBtn, side === 'front' && styles.segActive]} onPress={() => setSide('front')}>
              <Text style={[styles.segTxt, side === 'front' && { color: colors.bg }]}>Front</Text>
            </Pressable>
            <Pressable style={[styles.segBtn, side === 'back' && styles.segActive]} onPress={() => setSide('back')}>
              <Text style={[styles.segTxt, side === 'back' && { color: colors.bg }]}>Back</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.diagramRow}>
          <View style={styles.diagramBox}>
            <MuscleDiagram side={side} selectedSlug={selectedSlug} onSelectMuscle={pickMuscle} />
          </View>
          <View style={styles.subList}>
            {(selectedGroup?.subMuscles ?? []).map((s) => (
              <View key={s.id} style={styles.subCard}>
                <Text style={styles.subName}>{s.name}</Text>
                <Text style={styles.subRole}>{s.roleSummary}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>{selectedGroup?.name ?? 'Selected'} Exercises</Text>
      {(exercises.data ?? []).map((ex) => (
        <Pressable key={ex.id} style={styles.exRow} onPress={() => setDetail(ex)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.exName}>{ex.name}</Text>
            <Text style={styles.exMeta}>
              {ex.recommendedSets} · {ex.equipment} · {ex.difficulty}
            </Text>
          </View>
          <ChevronRight size={18} color={colors.dim} />
        </Pressable>
      ))}

      <Modal visible={!!detail} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{detail?.name}</Text>
              <Pressable onPress={() => setDetail(null)}><X size={22} color={colors.textSoft} /></Pressable>
            </View>
            {detail && (
              <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 28 }}>
                <DemoPlayer url={detail.demoMediaUrl} />

                <View style={styles.metaRow}>
                  <View style={styles.pillLime}><Text style={styles.pillLimeTxt}>{detail.primaryMuscle?.name}</Text></View>
                  <View style={styles.pill}><Text style={styles.pillTxt}>{detail.recommendedSets}</Text></View>
                  <View style={styles.pill}><Text style={styles.pillTxt}>{detail.defaultRestSec}s rest</Text></View>
                </View>

                <View style={styles.fiberCard}>
                  <Text style={styles.fiberTitle}>HOW THE MUSCLE FIBERS WORK</Text>
                  <Text style={styles.fiberBody}>{detail.fiberExplanation}</Text>
                </View>

                <Text style={styles.sectionTitle}>Step-by-Step Form Cues</Text>
                {detail.formCues.map((cue, idx) => (
                  <View key={idx} style={styles.cueRow}>
                    <View style={styles.cueNum}><Text style={styles.cueNumTxt}>{idx + 1}</Text></View>
                    <Text style={styles.cueTxt}>{cue}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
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
  chips: { gap: 8, paddingVertical: 2 },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  chipActive: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 12.5 },
  chipTxtActive: { color: colors.bg, fontFamily: fonts.bold },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 16 },
  sub: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11.5 },
  seg: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 9, padding: 3, borderWidth: 1, borderColor: colors.border },
  segBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  segActive: { backgroundColor: colors.lime },
  segTxt: { color: colors.muted, fontFamily: fonts.bold, fontSize: 11 },
  diagramRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  diagramBox: { flex: 1, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 6 },
  subList: { width: 138, gap: 8 },
  subCard: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 9 },
  subName: { color: colors.lime, fontFamily: fonts.bold, fontSize: 11.5 },
  subRole: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10.5, marginTop: 2 },
  sectionTitle: { color: colors.text, fontFamily: fonts.bold, fontSize: 15 },
  exRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14 },
  exName: { color: colors.text, fontFamily: fonts.bold, fontSize: 14.5 },
  exMeta: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12, marginTop: 3 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%', padding: 18 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 18, flex: 1 },
  demoWrap: { borderRadius: 16, overflow: 'hidden', backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderBright },
  demoFallback: { height: 180, borderRadius: 16, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderBright, alignItems: 'center', justifyContent: 'center' },
  demoPill: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(11,13,16,0.85)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: colors.limeBorder },
  demoBadge: { color: colors.lime, fontFamily: fonts.bold, fontSize: 10 },
  metaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  pillLime: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillLimeTxt: { color: colors.lime, fontFamily: fonts.bold, fontSize: 11.5 },
  pill: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillTxt: { color: colors.textSoft, fontFamily: fonts.semiBold, fontSize: 11.5 },
  fiberCard: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 14, padding: 13, gap: 5 },
  fiberTitle: { color: colors.lime, fontFamily: fonts.extraBold, fontSize: 11, letterSpacing: 0.7 },
  fiberBody: { color: colors.textSoft, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 19 },
  cueRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  cueNum: { width: 22, height: 22, borderRadius: 7, backgroundColor: colors.limeDim, alignItems: 'center', justifyContent: 'center' },
  cueNumTxt: { color: colors.lime, fontFamily: fonts.extraBold, fontSize: 11 },
  cueTxt: { flex: 1, color: colors.textSoft, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
});
