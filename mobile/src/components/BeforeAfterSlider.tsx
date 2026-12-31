import React, { useRef, useState } from 'react';
import { Image, LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import { MoveHorizontal } from 'lucide-react-native';
import { colors, fonts, radius } from '../theme/tokens';

interface Props {
  beforeUrl?: string | null;
  afterUrl?: string | null;
  beforeLabel?: string;
  afterLabel?: string;
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel = 'Week 1',
  afterLabel = 'Week 4',
}: Props) {
  const [width, setWidth] = useState(320);
  const [ratio, setRatio] = useState(0.5);
  const widthRef = useRef(320);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    widthRef.current = w;
    setWidth(w);
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        setRatio(Math.max(0.06, Math.min(0.94, e.nativeEvent.locationX / widthRef.current)));
      },
      onPanResponderMove: (e) => {
        setRatio(Math.max(0.06, Math.min(0.94, e.nativeEvent.locationX / widthRef.current)));
      },
    }),
  ).current;

  const posX = width * ratio;

  return (
    <View style={styles.frame} onLayout={onLayout} {...pan.panHandlers}>
      {/* Before Layer */}
      <View style={styles.layer}>
        {beforeUrl ? (
          <Image source={{ uri: beforeUrl }} style={styles.img} />
        ) : (
          <View style={[styles.placeholder, { backgroundColor: '#151B24' }]}>
            <Text style={styles.phText}>Baseline Silhouette</Text>
          </View>
        )}
      </View>

      {/* After Clipped Layer */}
      <View style={[styles.afterClip, { left: posX }]}>
        <View style={{ width, marginLeft: -posX, height: '100%' }}>
          {afterUrl ? (
            <Image source={{ uri: afterUrl }} style={styles.img} />
          ) : (
            <View style={[styles.placeholder, { backgroundColor: '#14201A' }]}>
              <Text style={[styles.phText, { color: colors.lime }]}>Latest Check-In</Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.badge, { left: 10 }]}>
        <Text style={styles.badgeTxt}>{beforeLabel}</Text>
      </View>
      <View style={[styles.badge, { right: 10, borderColor: colors.limeBorder }]}>
        <Text style={[styles.badgeTxt, { color: colors.lime }]}>{afterLabel}</Text>
      </View>

      <View style={[styles.divider, { left: posX - 1 }]} pointerEvents="none" />
      <View style={[styles.handle, { left: posX - 17 }]} pointerEvents="none">
        <MoveHorizontal size={16} color={colors.bg} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { height: 260, borderRadius: radius.card, overflow: 'hidden', borderWidth: 1, borderColor: colors.borderBright, backgroundColor: colors.bg },
  layer: { ...StyleSheet.absoluteFillObject },
  afterClip: { position: 'absolute', top: 0, bottom: 0, right: 0, overflow: 'hidden' },
  img: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  phText: { color: colors.muted, fontFamily: fonts.bold, fontSize: 13 },
  badge: { position: 'absolute', top: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(11,13,16,0.82)', borderWidth: 1, borderColor: colors.borderBright },
  badgeTxt: { color: colors.textSoft, fontFamily: fonts.bold, fontSize: 11 },
  divider: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: colors.lime },
  handle: { position: 'absolute', top: '50%', marginTop: -17, width: 34, height: 34, borderRadius: 17, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
});
