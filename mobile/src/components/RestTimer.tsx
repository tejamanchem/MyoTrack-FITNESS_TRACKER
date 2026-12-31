import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, tabular } from '../theme/tokens';

interface Props {
  initialSeconds: number;
  onFinish?: () => void;
}

export function RestTimer({ initialSeconds, onFinish }: Props) {
  const [remaining, setRemaining] = useState(initialSeconds);

  useEffect(() => {
    setRemaining(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onFinish?.();
      return;
    }
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [remaining, onFinish]);

  if (remaining <= 0) return null;

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <View style={styles.wrap}>
      <View>
        <Text style={styles.lbl}>REST TIMER</Text>
        <Text style={[styles.time, tabular]}>
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable style={styles.btn} onPress={() => setRemaining((r) => r + 15)}>
          <Text style={styles.btnTxt}>+15s</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.skip]} onPress={() => setRemaining(0)}>
          <Text style={styles.skipTxt}>Skip</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.cyanDim,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.4)',
    borderRadius: radius.sm,
    padding: 12,
  },
  lbl: { color: colors.cyan, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1 },
  time: { color: colors.cyan, fontFamily: fonts.extraBold, fontSize: 22 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.borderBright, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9 },
  btnTxt: { color: colors.text, fontFamily: fonts.bold, fontSize: 12 },
  skip: { backgroundColor: 'transparent', borderColor: colors.border },
  skipTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 12 },
});
