import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { api } from '../../api/endpoints';
import { MyoTrackLogo } from '../../components/MyoTrackLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, fonts, radius } from '../../theme/tokens';
import { DistanceUnit, Goal, WeightUnit } from '../../types/api';

export function LoginScreen({ onGoRegister }: { onGoRegister: () => void }) {
  const [email, setEmail] = useState('demo@myotrack.app');
  const [password, setPassword] = useState('MyoTrack123!');
  const [loading, setLoading] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      await setSession(res.user, res.accessToken, res.refreshToken);
    } catch (err: any) {
      Alert.alert('Login failed', err?.response?.data?.error?.message ?? 'Check your credentials and API URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.brandWrap}>
        <MyoTrackLogo size={68} />
        <Text style={styles.brand}>
          Myo<Text style={{ color: colors.lime }}>Track</Text>
        </Text>
        <Text style={styles.subtitle}>Muscle · Cardio · Macros · Progress</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
          placeholderTextColor={colors.dim}
        />
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor={colors.dim}
        />
        <Pressable style={styles.cta} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.ctaTxt}>Sign In</Text>}
        </Pressable>
      </View>

      <Pressable onPress={onGoRegister} style={styles.linkBtn}>
        <Text style={styles.linkTxt}>
          New to MyoTrack? <Text style={{ color: colors.lime }}>Create an account</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

export function RegisterScreen({ onGoLogin }: { onGoLogin: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);

  const handleRegister = async () => {
    setLoading(true);
    try {
      const res = await api.register(name.trim(), email.trim(), password);
      await setSession(res.user, res.accessToken, res.refreshToken);
    } catch (err: any) {
      Alert.alert('Registration failed', err?.response?.data?.error?.message ?? 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.brandWrap}>
        <MyoTrackLogo size={58} />
        <Text style={styles.title}>Create Account</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={colors.dim} />
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor={colors.dim} />
        <Text style={styles.label}>Password (min 8 chars)</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" placeholderTextColor={colors.dim} />
        <Pressable style={styles.cta} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.ctaTxt}>Get Started</Text>}
        </Pressable>
      </View>

      <Pressable onPress={onGoLogin} style={styles.linkBtn}>
        <Text style={styles.linkTxt}>
          Already have an account? <Text style={{ color: colors.lime }}>Sign In</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

export function OnboardingScreen() {
  const [height, setHeight] = useState('176');
  const [weight, setWeight] = useState('74.2');
  const [goal, setGoal] = useState<Goal>('cut');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>('km');
  const [saving, setSaving] = useState(false);
  const setUser = useAuthStore((s) => s.setUser);

  const finish = async () => {
    setSaving(true);
    try {
      const wNum = parseFloat(weight) || 74;
      const weightKg = weightUnit === 'lb' ? wNum / 2.20462 : wNum;
      const updated = await api.updateProfile({
        heightCm: parseFloat(height) || 175,
        currentWeightKg: Number(weightKg.toFixed(1)),
        goal,
        weightUnit,
        distanceUnit,
        completeOnboarding: true,
      });
      setUser(updated);
    } catch (err: any) {
      Alert.alert('Save failed', err?.message ?? 'Could not save onboarding profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Personalize MyoTrack</Text>
      <Text style={styles.subtitle}>Used for non-medical wellness macro estimates &amp; chart units.</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Height (cm)</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={height} onChangeText={setHeight} />

        <Text style={styles.label}>Current Weight ({weightUnit})</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={weight} onChangeText={setWeight} />

        <Text style={styles.label}>Primary Goal</Text>
        <View style={styles.row}>
          {(['cut', 'maintain', 'bulk'] as Goal[]).map((g) => (
            <Pressable key={g} onPress={() => setGoal(g)} style={[styles.chip, goal === g && styles.chipActive]}>
              <Text style={[styles.chipTxt, goal === g && styles.chipTxtActive]}>{g.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Preferred Units</Text>
        <View style={styles.row}>
          {(['kg', 'lb'] as WeightUnit[]).map((u) => (
            <Pressable key={u} onPress={() => setWeightUnit(u)} style={[styles.chip, weightUnit === u && styles.chipActive]}>
              <Text style={[styles.chipTxt, weightUnit === u && styles.chipTxtActive]}>{u}</Text>
            </Pressable>
          ))}
          {(['km', 'mi'] as DistanceUnit[]).map((u) => (
            <Pressable key={u} onPress={() => setDistanceUnit(u)} style={[styles.chip, distanceUnit === u && styles.chipActive]}>
              <Text style={[styles.chipTxt, distanceUnit === u && styles.chipTxtActive]}>{u}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.cta} onPress={finish} disabled={saving}>
          {saving ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.ctaTxt}>Launch Dashboard</Text>}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: 20, gap: 18 },
  brandWrap: { alignItems: 'center', gap: 8, marginBottom: 8 },
  brand: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 30, letterSpacing: -0.8 },
  title: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 24 },
  subtitle: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 18, gap: 10 },
  label: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 12, marginTop: 4 },
  input: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderBright, borderRadius: radius.sm, padding: 13, color: colors.text, fontFamily: fonts.medium, fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  chipActive: { backgroundColor: colors.limeDim, borderColor: colors.limeBorder },
  chipTxt: { color: colors.muted, fontFamily: fonts.bold, fontSize: 12 },
  chipTxtActive: { color: colors.lime },
  cta: { backgroundColor: colors.lime, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  ctaTxt: { color: colors.bg, fontFamily: fonts.extraBold, fontSize: 15 },
  linkBtn: { alignItems: 'center', paddingVertical: 6 },
  linkTxt: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13 },
});
