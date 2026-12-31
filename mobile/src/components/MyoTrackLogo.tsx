import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export function MyoTrackLogo({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Defs>
        <LinearGradient id="mtStroke" x1="18" y1="90" x2="102" y2="26" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#C6FF00" />
          <Stop offset="65%" stopColor="#A3F74E" />
          <Stop offset="100%" stopColor="#38BDF8" />
        </LinearGradient>
      </Defs>
      <Rect x="4" y="4" width="112" height="112" rx="30" fill="#0B0D10" stroke="#222933" strokeWidth="2" />
      <Path
        d="M26 84 V40 C26 35.5 31.2 33 34.7 35.9 L54.5 52.6 C57.7 55.3 62.3 55.3 65.5 52.6 L85.3 35.9 C88.8 33 94 35.5 94 40 V84"
        stroke="url(#mtStroke)"
        strokeWidth="12.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M36 69 H47 L53.5 56 L60 74 L66.5 60 L72 69 H84"
        stroke="#0B0D10"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M36 69 H47 L53.5 56 L60 74 L66.5 60 L72 69 H84"
        stroke="#F8FAFC"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="60" cy="31" r="5" fill="#C6FF00" />
    </Svg>
  );
}
