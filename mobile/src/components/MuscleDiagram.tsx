import React from 'react';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface Props {
  side: 'front' | 'back';
  selectedSlug: string;
  onSelectMuscle: (slug: string) => void;
}

export function MuscleDiagram({ side, selectedSlug, onSelectMuscle }: Props) {
  const fill = (slug: string) => (selectedSlug === slug ? colors.lime : '#232B38');

  if (side === 'front') {
    return (
      <Svg viewBox="0 0 180 250" width="100%" height={224}>
        <Ellipse cx="90" cy="24" rx="14" ry="17" fill="#1C232E" />
        <Path
          d="M56 54 Q90 46 124 54 L132 108 L119 140 L124 202 L114 242 L98 242 L96 168 L84 168 L82 242 L66 242 L56 202 L61 140 L48 108 Z"
          fill="#141922"
          stroke="#283140"
          strokeWidth={1.2}
        />
        <G onPress={() => onSelectMuscle('shoulders')}>
          <Path d="M52 54 Q40 60 39 76 L53 76 L61 58 Z" fill={fill('shoulders')} />
          <Path d="M128 54 Q140 60 141 76 L127 76 L119 58 Z" fill={fill('shoulders')} />
        </G>
        <G onPress={() => onSelectMuscle('chest')}>
          <Path d="M61 59 Q75 56 88 60 L88 86 Q72 90 61 82 Z" fill={fill('chest')} />
          <Path d="M119 59 Q105 56 92 60 L92 86 Q108 90 119 82 Z" fill={fill('chest')} />
        </G>
        <G onPress={() => onSelectMuscle('biceps')}>
          <Path d="M40 78 L52 80 L47 104 L35 101 Z" fill={fill('biceps')} />
          <Path d="M140 78 L128 80 L133 104 L145 101 Z" fill={fill('biceps')} />
        </G>
        <G onPress={() => onSelectMuscle('core')}>
          <Rect x="74" y="94" width="14" height="12" rx="3" fill={fill('core')} />
          <Rect x="92" y="94" width="14" height="12" rx="3" fill={fill('core')} />
          <Rect x="74" y="109" width="14" height="12" rx="3" fill={fill('core')} />
          <Rect x="92" y="109" width="14" height="12" rx="3" fill={fill('core')} />
          <Rect x="75" y="124" width="13" height="12" rx="3" fill={fill('core')} />
          <Rect x="92" y="124" width="13" height="12" rx="3" fill={fill('core')} />
        </G>
        <G onPress={() => onSelectMuscle('legs')}>
          <Path d="M61 143 Q72 141 85 150 L82 194 Q70 198 60 189 Z" fill={fill('legs')} />
          <Path d="M119 143 Q108 141 95 150 L98 194 Q110 198 120 189 Z" fill={fill('legs')} />
        </G>
      </Svg>
    );
  }

  return (
    <Svg viewBox="0 0 180 250" width="100%" height={224}>
      <Ellipse cx="90" cy="24" rx="14" ry="17" fill="#1C232E" />
      <Path
        d="M56 54 Q90 46 124 54 L132 108 L119 140 L124 202 L114 242 L98 242 L96 168 L84 168 L82 242 L66 242 L56 202 L61 140 L48 108 Z"
        fill="#141922"
        stroke="#283140"
        strokeWidth={1.2}
      />
      <G onPress={() => onSelectMuscle('shoulders')}>
        <Path d="M53 54 Q40 60 39 76 L53 75 L61 58 Z" fill={fill('shoulders')} />
        <Path d="M127 54 Q140 60 141 76 L127 75 L119 58 Z" fill={fill('shoulders')} />
      </G>
      <G onPress={() => onSelectMuscle('back')}>
        <Path d="M72 52 L108 52 L119 112 L90 128 L61 112 Z" fill={fill('back')} />
      </G>
      <G onPress={() => onSelectMuscle('triceps')}>
        <Path d="M40 77 L53 78 L48 107 L35 104 Z" fill={fill('triceps')} />
        <Path d="M140 77 L127 78 L132 107 L145 104 Z" fill={fill('triceps')} />
      </G>
      <G onPress={() => onSelectMuscle('legs')}>
        <Ellipse cx="75" cy="148" rx="14" ry="15" fill={fill('legs')} />
        <Ellipse cx="105" cy="148" rx="14" ry="15" fill={fill('legs')} />
        <Path d="M62 162 Q73 159 85 164 L82 197 Q70 202 60 194 Z" fill={fill('legs')} />
        <Path d="M118 162 Q107 159 95 164 L98 197 Q110 202 120 194 Z" fill={fill('legs')} />
      </G>
    </Svg>
  );
}
