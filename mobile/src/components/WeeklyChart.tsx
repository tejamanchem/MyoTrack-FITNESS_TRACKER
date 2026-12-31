import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts, radius, tabular } from '../theme/tokens';

interface DayPoint {
  day: string;
  distanceKm: number;
  calories: number;
}

export function WeeklyChart({ data }: { data: DayPoint[] }) {
  const [mode, setMode] = useState<'distance' | 'calories'>('distance');
  const [selected, setSelected] = useState(Math.min(data.length - 1, 3));

  const values = data.map((d) => (mode === 'distance' ? d.distanceKm : d.calories));
  const maxVal = Math.max(...values, 1) * 1.2;
  const accent = mode === 'distance' ? colors.cyan : colors.amber;
  const W = 326;
  const H = 132;
  const slot = W / Math.max(1, data.length);
  const barW = 26;
  const active = data[selected];

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View>
          <Text style={styles.title}>Weekly Activity</Text>
          <Text style={styles.sub}>Mon–Sun · tap any bar</Text>
        </View>
        <View style={styles.seg}>
          <Pressable
            onPress={() => setMode('distance')}
            style={[styles.segBtn, mode === 'distance' && styles.segActive]}
          >
            <Text style={[styles.segTxt, mode === 'distance' && styles.segTxtActive]}>Distance</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('calories')}
            style={[styles.segBtn, mode === 'calories' && styles.segActive]}
          >
            <Text style={[styles.segTxt, mode === 'calories' && styles.segTxtActive]}>Calories</Text>
          </Pressable>
        </View>
      </View>

      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {data.map((d, i) => {
          const val = mode === 'distance' ? d.distanceKm : d.calories;
          const bh = Math.max(8, (val / maxVal) * 86);
          const x = i * slot + (slot - barW) / 2;
          const y = 104 - bh;
          const isSel = i === selected;
          return (
            <React.Fragment key={d.day}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={bh}
                rx={7}
                fill={isSel ? accent : '#222A36'}
                onPress={() => setSelected(i)}
              />
              <SvgText
                x={x + barW / 2}
                y={124}
                textAnchor="middle"
                fontSize={11}
                fontWeight={isSel ? '700' : '500'}
                fill={isSel ? colors.text : colors.dim}
              >
                {d.day}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>

      {active && (
        <View style={styles.tip}>
          <Text style={styles.tipDay}>{active.day}</Text>
          <Text style={[styles.tipVal, tabular, { color: accent }]}>
            {mode === 'distance' ? `${active.distanceKm.toFixed(1)} km` : `${active.calories} kcal`}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, gap: 10 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { color: colors.text, fontFamily: fonts.bold, fontSize: 15 },
  sub: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11.5 },
  seg: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 10, padding: 3, borderWidth: 1, borderColor: colors.border },
  segBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 7 },
  segActive: { backgroundColor: colors.lime },
  segTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 11.5 },
  segTxtActive: { color: colors.bg, fontFamily: fonts.bold },
  tip: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.bg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.border },
  tipDay: { color: colors.text, fontFamily: fonts.bold, fontSize: 12.5 },
  tipVal: { fontFamily: fonts.bold, fontSize: 12.5 },
});
