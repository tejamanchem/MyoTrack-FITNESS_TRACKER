import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Lock, Search, X } from 'lucide-react-native';
import { api } from '../../api/endpoints';
import { BeforeAfterSlider } from '../../components/BeforeAfterSlider';
import { MacroSlider } from '../../components/MacroSlider';
import { WeightTrendChart } from '../../components/WeightTrendChart';
import { useFoodSearch, useLogMeal, useLogWeight, useNutritionSummary, useProgressPhotos, useWeightTrend } from '../../hooks/useQueries';
import { colors, fonts, radius, tabular } from '../../theme/tokens';
import { FoodItem, FoodState, MealType, PoseTag, WeightUnit } from '../../types/api';

export function DietProgressScreen({ initialSubTab = 'nutrition' }: { initialSubTab?: 'nutrition' | 'progress' }) {
  const [subTab, setSubTab] = useState<'nutrition' | 'progress'>(initialSubTab);
  const today = new Date().toISOString().slice(0, 10);

  // Nutrition state
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [pickedFood, setPickedFood] = useState<FoodItem | null>(null);
  const [foodState, setFoodState] = useState<FoodState>('cooked');
  const [grams, setGrams] = useState(150);
  const [mealType, setMealType] = useState<MealType>('lunch');

  // Progress state
  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [weightInp, setWeightInp] = useState('74.2');
  const [poseTag, setPoseTag] = useState<PoseTag>('front');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 280);
    return () => clearTimeout(t);
  }, [query]);

  const nut = useNutritionSummary(today);
  const foods = useFoodSearch(debounced, foodState);
  const logMeal = useLogMeal(today);
  const weightTrend = useWeightTrend();
  const logWeight = useLogWeight();
  const photos = useProgressPhotos();

  const scale = (v: number) => ((v * grams) / 100);

  const handleLogMeal = async () => {
    if (!pickedFood) return;
    await logMeal.mutateAsync({ foodId: pickedFood.id, mealType, state: foodState, grams });
    setPickedFood(null);
    setQuery('');
    Alert.alert('Logged', `Added ${Math.round(grams)}g ${pickedFood.name} to ${mealType}.`);
  };

  const handleLogWeight = async () => {
    const val = parseFloat(weightInp);
    if (!val) return;
    await logWeight.mutateAsync({ date: today, weight: val, unit });
    Alert.alert('Saved', `Logged ${val.toFixed(1)} ${unit}.`);
  };

  const handleUploadPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission required', 'Allow photo library access to add private check-ins.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (res.canceled || !res.assets[0]) return;

    setUploading(true);
    try {
      const asset = res.assets[0];
      const contentType = asset.mimeType ?? 'image/jpeg';
      // 1. Request pre-signed private S3/MinIO PUT URL (never proxy through Node)
      const presigned = await api.requestPhotoUploadUrl({
        contentType,
        poseTag,
        weightKg: weightTrend.data?.latestKg ?? undefined,
      });
      // 2. Upload binary directly to object storage
      const blob = await (await fetch(asset.uri)).blob();
      await fetch(presigned.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: blob,
      });
      // 3. Trigger async Kafka EXIF-strip + thumbnail worker
      await api.completePhotoUpload(presigned.photoId);
      photos.refetch();
      Alert.alert('Encrypted Upload Complete', 'Your private check-in is queued for EXIF stripping.');
    } catch {
      Alert.alert('Upload failed', 'Could not upload to private storage.');
    } finally {
      setUploading(false);
    }
  };

  const totals = nut.data?.totals ?? { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 };
  const targets = nut.data?.targets ?? { calories: 2200, proteinG: 165, carbsG: 230, fatG: 68 };
  const photoList = photos.data?.photos ?? [];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={nut.isRefetching || weightTrend.isRefetching}
          onRefresh={() => { nut.refetch(); weightTrend.refetch(); photos.refetch(); }}
          tintColor={colors.lime}
        />
      }
    >
      <Text style={styles.title}>Diet &amp; Progress</Text>

      <View style={styles.seg}>
        <Pressable style={[styles.segBtn, subTab === 'nutrition' && styles.segActive]} onPress={() => setSubTab('nutrition')}>
          <Text style={[styles.segTxt, subTab === 'nutrition' && styles.segTxtActive]}>Nutrition</Text>
        </Pressable>
        <Pressable style={[styles.segBtn, subTab === 'progress' && styles.segActive]} onPress={() => setSubTab('progress')}>
          <Text style={[styles.segTxt, subTab === 'progress' && styles.segTxtActive]}>Progress</Text>
        </Pressable>
      </View>

      {subTab === 'nutrition' ? (
        <>
          <View style={styles.card}>
            <Text style={styles.sub}>Calories Consumed</Text>
            <Text style={[styles.bigCal, tabular]}>
              {Math.round(totals.calories)} <Text style={styles.ofCal}>/ {targets.calories} kcal</Text>
            </Text>
            <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, (totals.calories / Math.max(1, targets.calories)) * 100)}%`, backgroundColor: colors.amber }]} /></View>

            <View style={styles.macroRow}>
              {[
                { label: 'Protein', val: totals.proteinG, goal: targets.proteinG, color: colors.lime },
                { label: 'Carbs', val: totals.carbsG, goal: targets.carbsG, color: colors.cyan },
                { label: 'Fat', val: totals.fatG, goal: targets.fatG, color: colors.coral },
              ].map((m) => (
                <View key={m.label} style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.mLbl}>{m.label} · <Text style={[tabular, { color: m.color }]}>{Math.round(m.val)}g</Text></Text>
                  <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, (m.val / Math.max(1, m.goal)) * 100)}%`, backgroundColor: m.color }]} /></View>
                  <Text style={[styles.mGoal, tabular]}>Goal {m.goal}g</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.searchBox}>
            <Search size={17} color={colors.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search food (e.g., Rice, Paneer, Chicken, Eggs)"
              placeholderTextColor={colors.dim}
              value={query}
              onChangeText={setQuery}
            />
          </View>

          {debounced.trim().length > 0 && (
            <View style={styles.card}>
              {(foods.data ?? []).map((f) => (
                <Pressable key={f.id} style={styles.foodRow} onPress={() => { setPickedFood(f); setFoodState(f.state); }}>
                  <View>
                    <Text style={styles.foodName}>{f.name}</Text>
                    <Text style={styles.sub}>{f.category} · {f.state}</Text>
                  </View>
                  <Text style={[styles.foodKcal, tabular]}>{Math.round(f.calories)} kcal / 100g</Text>
                </Pressable>
              ))}
            </View>
          )}

          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((meal) => {
            const list = nut.data?.meals[meal] ?? [];
            return (
              <View key={meal} style={styles.card}>
                <Text style={styles.mealTitle}>{meal.toUpperCase()}</Text>
                {list.length === 0 ? (
                  <Text style={styles.sub}>No items logged yet.</Text>
                ) : (
                  list.map((it) => (
                    <View key={it.id} style={styles.logRow}>
                      <Text style={styles.foodName}>{it.food.name} · {Math.round(it.grams)}g {it.state}</Text>
                      <Text style={[styles.foodKcal, tabular]}>{Math.round(it.calories)} kcal</Text>
                    </View>
                  ))
                )}
              </View>
            );
          })}

          {nut.data?.estimate && (
            <View style={[styles.card, { borderColor: 'rgba(245,158,11,0.3)' }]}>
              <Text style={styles.mealTitle}>DAILY PLAN SUGGESTION ({nut.data.estimate.goal.toUpperCase()})</Text>
              <Text style={[styles.sub, tabular]}>
                {nut.data.estimate.calories} kcal · P {nut.data.estimate.proteinG}g · C {nut.data.estimate.carbsG}g · F {nut.data.estimate.fatG}g
              </Text>
              <Text style={styles.disclaimer}>{nut.data.estimate.disclaimer}</Text>
            </View>
          )}
        </>
      ) : (
        <>
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Daily Weight Check-In</Text>
              <View style={styles.unitSeg}>
                {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                  <Pressable key={u} style={[styles.unitBtn, unit === u && styles.segActive]} onPress={() => setUnit(u)}>
                    <Text style={[styles.unitTxt, unit === u && { color: colors.bg }]}>{u}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.row}>
              <TextInput style={[styles.weightInput, tabular]} keyboardType="numeric" value={weightInp} onChangeText={setWeightInp} />
              <Pressable style={styles.logBtn} onPress={handleLogWeight}>
                <Text style={styles.logBtnTxt}>+ Log Today</Text>
              </Pressable>
            </View>
            <WeightTrendChart points={weightTrend.data?.points ?? []} unit={unit} />
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Progress Photos</Text>
              <View style={styles.lockBadge}>
                <Lock size={11} color={colors.emerald} />
                <Text style={styles.lockTxt}>Encrypted &amp; Private</Text>
              </View>
            </View>

            <BeforeAfterSlider
              beforeUrl={photoList[photoList.length - 1]?.url}
              afterUrl={photoList[0]?.url}
              beforeLabel="Week 1"
              afterLabel="Week 4"
            />

            <View style={styles.poseRow}>
              {(['front', 'side', 'back'] as PoseTag[]).map((t) => (
                <Pressable key={t} style={[styles.poseChip, poseTag === t && styles.poseActive]} onPress={() => setPoseTag(t)}>
                  <Text style={[styles.poseTxt, poseTag === t && { color: colors.lime }]}>{t.toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.uploadBtn} onPress={handleUploadPhoto} disabled={uploading}>
              <Camera size={16} color={colors.text} />
              <Text style={styles.uploadTxt}>{uploading ? 'Uploading to S3...' : '+ Add Check-In Photo'}</Text>
            </Pressable>
          </View>
        </>
      )}

      <Modal visible={!!pickedFood} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{pickedFood?.name}</Text>
              <Pressable onPress={() => setPickedFood(null)}><X size={22} color={colors.textSoft} /></Pressable>
            </View>
            {pickedFood && (
              <View style={{ gap: 14 }}>
                <View style={styles.seg}>
                  {(['raw', 'cooked'] as FoodState[]).map((s) => (
                    <Pressable key={s} style={[styles.segBtn, foodState === s && styles.segActive]} onPress={() => setFoodState(s)}>
                      <Text style={[styles.segTxt, foodState === s && styles.segTxtActive]}>{s.toUpperCase()}</Text>
                    </Pressable>
                  ))}
                </View>

                <MacroSlider grams={grams} onChange={setGrams} />

                <View style={styles.macroGrid}>
                  <View style={styles.mBox}><Text style={[styles.mBoxVal, tabular, { color: colors.amber }]}>{Math.round(scale(pickedFood.calories))}</Text><Text style={styles.mBoxLbl}>kcal</Text></View>
                  <View style={styles.mBox}><Text style={[styles.mBoxVal, tabular, { color: colors.lime }]}>{scale(pickedFood.proteinG).toFixed(1)}</Text><Text style={styles.mBoxLbl}>Prot</Text></View>
                  <View style={styles.mBox}><Text style={[styles.mBoxVal, tabular, { color: colors.cyan }]}>{scale(pickedFood.carbsG).toFixed(1)}</Text><Text style={styles.mBoxLbl}>Carb</Text></View>
                  <View style={styles.mBox}><Text style={[styles.mBoxVal, tabular, { color: colors.coral }]}>{scale(pickedFood.fatG).toFixed(1)}</Text><Text style={styles.mBoxLbl}>Fat</Text></View>
                </View>

                <View style={styles.poseRow}>
                  {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((m) => (
                    <Pressable key={m} style={[styles.poseChip, mealType === m && styles.poseActive]} onPress={() => setMealType(m)}>
                      <Text style={[styles.poseTxt, mealType === m && { color: colors.lime }]}>{m}</Text>
                    </Pressable>
                  ))}
                </View>

                <Pressable style={styles.cta} onPress={handleLogMeal}>
                  <Text style={styles.ctaTxt}>Add to Today's Log</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  title: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 25 },
  seg: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: colors.border },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segActive: { backgroundColor: colors.lime },
  segTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 13 },
  segTxtActive: { color: colors.bg, fontFamily: fonts.bold },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, gap: 10 },
  cardTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 15.5 },
  sub: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12 },
  bigCal: { color: colors.amber, fontFamily: fonts.extraBold, fontSize: 28 },
  ofCal: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 14 },
  track: { height: 8, backgroundColor: colors.bg, borderRadius: 999, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  fill: { height: '100%', borderRadius: 999 },
  macroRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  mLbl: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 11 },
  mGoal: { color: colors.dim, fontFamily: fonts.regular, fontSize: 10 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderBright, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11 },
  searchInput: { flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 13.5 },
  foodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderColor: colors.border },
  foodName: { color: colors.text, fontFamily: fonts.semiBold, fontSize: 13.5 },
  foodKcal: { color: colors.amber, fontFamily: fonts.bold, fontSize: 12.5 },
  mealTitle: { color: colors.textSoft, fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.7 },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderColor: colors.border },
  disclaimer: { color: colors.dim, fontFamily: fonts.regular, fontSize: 11 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  unitSeg: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 9, padding: 3, borderWidth: 1, borderColor: colors.border },
  unitBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  unitTxt: { color: colors.muted, fontFamily: fonts.bold, fontSize: 11.5 },
  row: { flexDirection: 'row', gap: 8 },
  weightInput: { flex: 1, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderBright, borderRadius: 11, paddingHorizontal: 12, color: colors.text, fontFamily: fonts.bold, fontSize: 15 },
  logBtn: { backgroundColor: colors.lime, borderRadius: 11, paddingHorizontal: 16, justifyContent: 'center' },
  logBtnTxt: { color: colors.bg, fontFamily: fonts.bold, fontSize: 13 },
  lockBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(52,211,153,0.14)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  lockTxt: { color: colors.emerald, fontFamily: fonts.bold, fontSize: 10.5 },
  poseRow: { flexDirection: 'row', gap: 6 },
  poseChip: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  poseActive: { borderColor: colors.limeBorder, backgroundColor: colors.limeDim },
  poseTxt: { color: colors.muted, fontFamily: fonts.bold, fontSize: 11 },
  uploadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.borderBright, borderRadius: 12, paddingVertical: 12 },
  uploadTxt: { color: colors.text, fontFamily: fonts.bold, fontSize: 13.5 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 18 },
  macroGrid: { flexDirection: 'row', gap: 8 },
  mBox: { flex: 1, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingVertical: 10, alignItems: 'center' },
  mBoxVal: { fontFamily: fonts.extraBold, fontSize: 15 },
  mBoxLbl: { color: colors.muted, fontFamily: fonts.medium, fontSize: 10.5 },
  cta: { backgroundColor: colors.lime, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  ctaTxt: { color: colors.bg, fontFamily: fonts.extraBold, fontSize: 14 },
});
