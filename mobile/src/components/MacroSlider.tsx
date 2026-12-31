import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { colors, fonts, radius, tabular } from '../theme/tokens';

interface Props {
  grams: number;
  onChange: (g: number) => void;
  presets?: number[];
}

export function MacroSlider({ grams, onChange, presets = [50, 100, 150, 200] }: Props) {
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Text style={styles.lbl}>Serving Weight</Text>
        <Text style={[styles.val, tabular]}>{Math.round(grams)} g</Text>
      </View>
      <Slider
        minimumValue={10}
        maximumValue={400}
        step={5}
        value={grams}
        onValueChange={onChange}
        minimumTrackTintColor={colors.lime}
        maximumTrackTintColor={colors.borderBright}
        thumbTintColor={colors.lime}
      />
      <View style={styles.pills}>
        {presets.map((p) => {
          const active = Math.round(grams) === p;
          return (
            <Pressable key={p} onPress={() => onChange(p)} style={[styles.pill, active && styles.pillActive]}>
              <Text style={[styles.pillTxt, tabular, active && styles.pillTxtActive]}>{p}g</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: 12, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lbl: { color: colors.textSoft, fontFamily: fonts.semiBold, fontSize: 12.5 },
  val: { color: colors.lime, fontFamily: fonts.extraBold, fontSize: 18 },
  pills: { flexDirection: 'row', gap: 8 },
  pill: { flex: 1, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  pillActive: { backgroundColor: colors.limeDim, borderColor: colors.limeBorder },
  pillTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 12 },
  pillTxtActive: { color: colors.lime, fontFamily: fonts.bold },
});
