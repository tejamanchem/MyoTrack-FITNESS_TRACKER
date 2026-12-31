import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '../theme/tokens';
import { WeightUnit } from '../types/api';

interface Point {
  date: string;
  weightKg: number;
  rollingAvgKg: number;
}

export function WeightTrendChart({ points, unit }: { points: Point[]; unit: WeightUnit }) {
  if (points.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTxt}>Log at least 2 days to see your rolling trend line.</Text>
      </View>
    );
  }

  const mult = unit === 'lb' ? 2.20462 : 1;
  const daily = points.map((p) => p.weightKg * mult);
  const avg = points.map((p) => p.rollingAvgKg * mult);
  const all = [...daily, ...avg];
  const min = Math.min(...all) - 0.4 * mult;
  const max = Math.max(...all) + 0.4 * mult;

  const W = 326;
  const H = 152;
  const padL = 38;
  const padR = 10;
  const padT = 12;
  const padB = 22;
  const cW = W - padL - padR;
  const cH = H - padT - padB;

  const xOf = (i: number) => padL + (i / (points.length - 1)) * cW;
  const yOf = (v: number) => padT + (1 - (v - min) / (max - min || 1)) * cH;

  const dailyStr = daily.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const avgStr = avg.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');

  return (
    <View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {[0, 0.5, 1].map((f) => {
          const val = min + (max - min) * f;
          const y = yOf(val);
          return (
            <React.Fragment key={f}>
              <Line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#1F2631" strokeDasharray="3 4" />
              <SvgText x={padL - 6} y={y + 3} fontSize={9.5} textAnchor="end" fill={colors.dim}>
                {val.toFixed(1)}
              </SvgText>
            </React.Fragment>
          );
        })}
        <Polyline points={avgStr} fill="none" stroke={colors.lime} strokeWidth={2.4} strokeLinecap="round" />
        <Polyline points={dailyStr} fill="none" stroke={colors.cyan} strokeWidth={1.6} strokeDasharray="4 3" />
        <Circle
          cx={xOf(daily.length - 1)}
          cy={yOf(daily[daily.length - 1])}
          r={4}
          fill={colors.cyan}
          stroke={colors.bg}
          strokeWidth={1.5}
        />
      </Svg>
      <View style={styles.legend}>
        <View style={styles.legItem}>
          <View style={[styles.swatch, { backgroundColor: colors.cyan }]} />
          <Text style={styles.legTxt}>Daily Weight</Text>
        </View>
        <View style={styles.legItem}>
          <View style={[styles.swatch, { backgroundColor: colors.lime, height: 3 }]} />
          <Text style={styles.legTxt}>7-Day Rolling Avg</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { height: 120, alignItems: 'center', justifyContent: 'center' },
  emptyTxt: { color: colors.dim, fontFamily: fonts.medium, fontSize: 12 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 4 },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 2, borderRadius: 2 },
  legTxt: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11 },
});
