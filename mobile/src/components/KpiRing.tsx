import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts, radius, tabular } from '../theme/tokens';

interface Props {
  label: string;
  value: number;
  goal: number;
  unit: string;
  color: string;
  decimals?: number;
}

export function KpiRing({ label, value, goal, unit, color, decimals = 0 }: Props) {
  const size = 80;
  const stroke = 6.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value / Math.max(1, goal)));
  const offset = c * (1 - pct);
  const display = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));

  return (
    <View style={styles.card}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1E2530" strokeWidth={stroke} />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={offset}
          />
        </Svg>
        <View style={styles.center}>
          <Text style={[styles.val, tabular]}>{display}</Text>
          <Text style={styles.unit}>{unit}</Text>
        </View>
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.goal, tabular]}>
        {display} / {goal} {unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 5,
  },
  center: { position: 'absolute', alignItems: 'center' },
  val: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 16 },
  unit: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 9.5 },
  label: { color: colors.textSoft, fontFamily: fonts.bold, fontSize: 12 },
  goal: { color: colors.dim, fontFamily: fonts.medium, fontSize: 10 },
});
