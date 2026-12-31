import { TextStyle } from 'react-native';

export const colors = {
  bg: '#0B0D10',
  surface: '#14181F',
  surface2: '#1A2029',
  border: '#222933',
  borderBright: '#2F3948',

  lime: '#C6FF00',
  limeDim: 'rgba(198,255,0,0.14)',
  limeBorder: 'rgba(198,255,0,0.36)',
  cyan: '#38BDF8',
  cyanDim: 'rgba(56,189,248,0.14)',
  amber: '#F59E0B',
  amberDim: 'rgba(245,158,11,0.14)',
  emerald: '#34D399',
  coral: '#FB7185',

  text: '#F8FAFC',
  textSoft: '#CBD5E1',
  muted: '#94A3B8',
  dim: '#64748B',

  gold: '#FACC15',
  silver: '#CBD5E1',
  bronze: '#D97706',
} as const;

export const radius = {
  card: 16,
  sm: 12,
  pill: 999,
} as const;

export const tabular: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
} as const;
