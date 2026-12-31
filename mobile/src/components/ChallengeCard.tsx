import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { ChallengeDetail } from '../types/api';
import { colors, fonts, radius, tabular } from '../theme/tokens';

function fmtValue(metric: ChallengeDetail['metric'], val: number): string {
  if (metric === 'duration_sec') {
    const m = Math.floor(val / 60);
    const s = val % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  }
  return `${val} reps`;
}

export function ChallengeCard({
  challenge,
  onLogAttempt,
}: {
  challenge: ChallengeDetail;
  onLogAttempt: (challenge: ChallengeDetail) => void;
}) {
  const pct = Math.min(100, (challenge.myBest / Math.max(1, challenge.leaderScore)) * 100);

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.sub}>Leader: {challenge.leaderName}</Text>
        </View>
        <View style={styles.pill}>
          <Text style={styles.pillTxt}>{challenge.metric === 'duration_sec' ? 'Duration' : 'Reps'}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.lbl}>YOUR BEST</Text>
          <Text style={[styles.val, tabular, { color: colors.lime }]}>{fmtValue(challenge.metric, challenge.myBest)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.lbl}>LEADER</Text>
          <Text style={[styles.val, tabular, { color: colors.amber }]}>{fmtValue(challenge.metric, challenge.leaderScore)}</Text>
        </View>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>

      <Pressable style={styles.btn} onPress={() => onLogAttempt(challenge)}>
        <Plus size={15} color={colors.bg} />
        <Text style={styles.btnTxt}>Log Attempt</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, gap: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  title: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 16 },
  sub: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, marginTop: 2 },
  pill: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  pillTxt: { color: colors.textSoft, fontFamily: fonts.semiBold, fontSize: 10.5 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 9 },
  lbl: { color: colors.dim, fontFamily: fonts.bold, fontSize: 9.5, letterSpacing: 0.6 },
  val: { fontFamily: fonts.extraBold, fontSize: 15, marginTop: 2 },
  track: { height: 7, backgroundColor: colors.bg, borderRadius: 999, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  fill: { height: '100%', backgroundColor: colors.lime, borderRadius: 999 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.lime, paddingVertical: 11, borderRadius: 12 },
  btnTxt: { color: colors.bg, fontFamily: fonts.bold, fontSize: 13.5 },
});
