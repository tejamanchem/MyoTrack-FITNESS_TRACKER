import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChevronLeft, Flame, Key, Minus, Plus, Send, Trophy, X } from 'lucide-react-native';
import { api } from '../../api/endpoints';
import { ChallengeCard } from '../../components/ChallengeCard';
import { useLeaderboard, useRoomDetail, useRooms, useSubmitChallenge } from '../../hooks/useQueries';
import { colors, fonts, radius, tabular } from '../../theme/tokens';
import { ChallengeDetail, ChallengeExerciseKey } from '../../types/api';

export function GroupsScreen() {
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [starters, setStarters] = useState<ChallengeExerciseKey[]>(['pushups', 'pullups', 'squats', 'plank']);

  const rooms = useRooms();

  if (activeRoomId) {
    return <RoomDetailView roomId={activeRoomId} onBack={() => setActiveRoomId(null)} />;
  }

  const toggleStarter = (key: ChallengeExerciseKey) => {
    setStarters((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  };

  const handleCreate = async () => {
    if (!roomName.trim()) return;
    try {
      const room = await api.createRoom(roomName.trim(), starters.length ? starters : ['pushups']);
      setCreateOpen(false);
      setRoomName('');
      await rooms.refetch();
      setActiveRoomId(room.id);
    } catch {
      Alert.alert('Error', 'Could not create room.');
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    try {
      const room = await api.joinRoom(joinCode.trim().toUpperCase());
      setJoinOpen(false);
      setJoinCode('');
      await rooms.refetch();
      setActiveRoomId(room.id);
    } catch {
      Alert.alert('Not found', 'Check the invite code and try again.');
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={rooms.isRefetching} onRefresh={rooms.refetch} tintColor={colors.lime} />}
    >
      <Text style={styles.title}>Challenge Rooms</Text>

      <View style={styles.actionRow}>
        <Pressable style={styles.btnLime} onPress={() => setCreateOpen(true)}>
          <Plus size={15} color={colors.bg} />
          <Text style={styles.btnLimeTxt}>Create Room</Text>
        </Pressable>
        <Pressable style={styles.btnSec} onPress={() => setJoinOpen(true)}>
          <Key size={14} color={colors.text} />
          <Text style={styles.btnSecTxt}>Join via Code</Text>
        </Pressable>
      </View>

      {(rooms.data ?? []).map((room) => (
        <Pressable key={room.id} style={styles.roomCard} onPress={() => setActiveRoomId(room.id)}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.roomName}>{room.name}</Text>
              <Text style={styles.sub}>
                {room.challengeCount} challenges · {room.memberCount} members · Code {room.inviteCode}
              </Text>
            </View>
            <View style={styles.rankPill}>
              <Text style={[styles.rankTxt, tabular]}>#{room.myRank} of {room.memberCount}</Text>
            </View>
          </View>
        </Pressable>
      ))}

      <Modal visible={createOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Create Room</Text>
              <Pressable onPress={() => setCreateOpen(false)}><X size={22} color={colors.textSoft} /></Pressable>
            </View>
            <TextInput style={styles.input} placeholder="Room name (e.g., Morning Crew)" placeholderTextColor={colors.dim} value={roomName} onChangeText={setRoomName} />
            <Text style={styles.sub}>Starter Challenges:</Text>
            <View style={styles.chipWrap}>
              {(['pushups', 'pullups', 'squats', 'plank'] as ChallengeExerciseKey[]).map((k) => {
                const on = starters.includes(k);
                return (
                  <Pressable key={k} style={[styles.chip, on && styles.chipActive]} onPress={() => toggleStarter(k)}>
                    <Text style={[styles.chipTxt, on && { color: colors.lime }]}>{k.toUpperCase()}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable style={styles.btnLime} onPress={handleCreate}><Text style={styles.btnLimeTxt}>Create Challenge Room</Text></Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={joinOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Join via Invite Code</Text>
              <Pressable onPress={() => setJoinOpen(false)}><X size={22} color={colors.textSoft} /></Pressable>
            </View>
            <TextInput style={[styles.input, tabular]} placeholder="e.g., BLR-921" placeholderTextColor={colors.dim} autoCapitalize="characters" value={joinCode} onChangeText={setJoinCode} />
            <Pressable style={styles.btnLime} onPress={handleJoin}><Text style={styles.btnLimeTxt}>Join Room</Text></Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function RoomDetailView({ roomId, onBack }: { roomId: string; onBack: () => void }) {
  const [sub, setSub] = useState<'challenges' | 'leaderboard' | 'feed'>('challenges');
  const [lbWindow, setLbWindow] = useState<'week' | 'all'>('week');
  const [attempt, setAttempt] = useState<ChallengeDetail | null>(null);
  const [reps, setReps] = useState(20);
  const [plankSec, setPlankSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState('');

  const detail = useRoomDetail(roomId);
  const lb = useLeaderboard(roomId, lbWindow);
  const submit = useSubmitChallenge(roomId);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setPlankSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const handleSubmitAttempt = async () => {
    if (!attempt) return;
    const val = attempt.metric === 'duration_sec' ? Math.max(1, plankSec) : Math.max(1, reps);
    const res: any = await submit.mutateAsync({ challengeId: attempt.id, value: val });
    setRunning(false);
    setPlankSec(0);
    setAttempt(null);
    Alert.alert(res?.queued ? 'Queued Offline' : 'Submitted!', res?.queued ? 'Will sync when back online.' : 'Leaderboard updated!');
  };

  const handlePost = async () => {
    if (!note.trim()) return;
    await api.postFeedNote(roomId, note.trim());
    setNote('');
    detail.refetch();
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={detail.isRefetching} onRefresh={() => { detail.refetch(); lb.refetch(); }} tintColor={colors.lime} />}
    >
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={onBack}><ChevronLeft size={20} color={colors.text} /></Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.roomName}>{detail.data?.room.name ?? 'Room'}</Text>
          <Text style={styles.sub}>Code: {detail.data?.room.inviteCode}</Text>
        </View>
      </View>

      <View style={styles.seg}>
        {(['challenges', 'leaderboard', 'feed'] as const).map((t) => (
          <Pressable key={t} style={[styles.segBtn, sub === t && styles.segActive]} onPress={() => setSub(t)}>
            <Text style={[styles.segTxt, sub === t && styles.segTxtActive]}>
              {t === 'challenges' ? 'Challenges' : t === 'leaderboard' ? 'Leaderboard' : 'Feed'}
            </Text>
          </Pressable>
        ))}
      </View>

      {sub === 'challenges' && (detail.data?.challenges ?? []).map((ch) => (
        <ChallengeCard key={ch.id} challenge={ch} onLogAttempt={(c) => { setAttempt(c); setReps(Math.max(10, c.myBest + 1)); setPlankSec(0); setRunning(false); }} />
      ))}

      {sub === 'leaderboard' && (
        <>
          <View style={styles.chipWrap}>
            {(['week', 'all'] as const).map((w) => (
              <Pressable key={w} style={[styles.chip, lbWindow === w && styles.chipActive]} onPress={() => setLbWindow(w)}>
                <Text style={[styles.chipTxt, lbWindow === w && { color: colors.lime }]}>{w === 'week' ? 'This Week' : 'All Time'}</Text>
              </Pressable>
            ))}
          </View>
          {(lb.data?.rows ?? []).map((r) => (
            <View
              key={r.userId}
              style={[
                styles.lbRow,
                r.rank === 1 && { borderColor: colors.gold },
                r.rank === 2 && { borderColor: colors.silver },
                r.rank === 3 && { borderColor: colors.bronze },
              ]}
            >
              <Text style={[styles.lbRank, tabular, r.rank === 1 && { color: colors.gold }]}>#{r.rank}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.roomName}>{r.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Flame size={11} color={colors.lime} />
                  <Text style={styles.sub}>{r.streakDays}d streak</Text>
                </View>
              </View>
              <Text style={[styles.lbPts, tabular]}>{r.points} PTS</Text>
            </View>
          ))}
        </>
      )}

      {sub === 'feed' && (
        <>
          <View style={styles.composer}>
            <TextInput style={styles.composerInput} placeholder="Share a PR or hype note..." placeholderTextColor={colors.dim} value={note} onChangeText={setNote} />
            <Pressable style={styles.sendBtn} onPress={handlePost}><Send size={15} color={colors.bg} /></Pressable>
          </View>
          {(detail.data?.feed ?? []).map((ev) => (
            <View key={ev.id} style={styles.feedCard}>
              <Text style={styles.feedTxt}>
                <Text style={{ fontFamily: fonts.bold }}>{ev.user.name}</Text> {ev.message}
              </Text>
              <View style={styles.chipWrap}>
                {['🔥', '💪', '👏'].map((em) => {
                  const found = ev.reactions.find((r) => r.emoji === em);
                  return (
                    <Pressable key={em} style={[styles.reactPill, found?.reacted && styles.chipActive]} onPress={async () => { await api.reactToFeedEvent(ev.id, em); detail.refetch(); }}>
                      <Text style={styles.reactTxt}>{em} {found?.count ?? 0}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </>
      )}

      <Modal visible={!!attempt} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{attempt?.title}</Text>
              <Pressable onPress={() => { setRunning(false); setAttempt(null); }}><X size={22} color={colors.textSoft} /></Pressable>
            </View>
            {attempt?.metric === 'reps' ? (
              <View style={styles.counter}>
                <Pressable style={styles.cntBtn} onPress={() => setReps((r) => Math.max(0, r - 1))}><Minus size={20} color={colors.text} /></Pressable>
                <Text style={[styles.cntVal, tabular]}>{reps}</Text>
                <Pressable style={styles.cntBtn} onPress={() => setReps((r) => r + 1)}><Plus size={20} color={colors.text} /></Pressable>
              </View>
            ) : (
              <View style={{ alignItems: 'center', gap: 12 }}>
                <Text style={[styles.cntVal, tabular]}>
                  {String(Math.floor(plankSec / 60)).padStart(2, '0')}:{String(plankSec % 60).padStart(2, '0')}
                </Text>
                <View style={styles.actionRow}>
                  <Pressable style={styles.btnLime} onPress={() => setRunning((r) => !r)}>
                    <Text style={styles.btnLimeTxt}>{running ? 'Pause' : 'Start Timer'}</Text>
                  </Pressable>
                  <Pressable style={styles.btnSec} onPress={() => { setRunning(false); setPlankSec(0); }}>
                    <Text style={styles.btnSecTxt}>Reset</Text>
                  </Pressable>
                </View>
              </View>
            )}
            <Pressable style={styles.btnLime} onPress={handleSubmitAttempt}>
              <Trophy size={15} color={colors.bg} />
              <Text style={styles.btnLimeTxt}>Submit Attempt</Text>
            </Pressable>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', gap: 10 },
  btnLime: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.lime, borderRadius: 12, paddingVertical: 12 },
  btnLimeTxt: { color: colors.bg, fontFamily: fonts.extraBold, fontSize: 13.5 },
  btnSec: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.borderBright, borderRadius: 12, paddingVertical: 12 },
  btnSecTxt: { color: colors.text, fontFamily: fonts.bold, fontSize: 13.5 },
  roomCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 15 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  roomName: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 16 },
  sub: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12, marginTop: 2 },
  rankPill: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  rankTxt: { color: colors.lime, fontFamily: fonts.extraBold, fontSize: 11.5 },
  seg: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: colors.border },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segActive: { backgroundColor: colors.lime },
  segTxt: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 12.5 },
  segTxtActive: { color: colors.bg, fontFamily: fonts.bold },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  chipActive: { backgroundColor: colors.limeDim, borderColor: colors.limeBorder },
  chipTxt: { color: colors.muted, fontFamily: fonts.bold, fontSize: 11.5 },
  lbRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13 },
  lbRank: { color: colors.muted, fontFamily: fonts.extraBold, fontSize: 16, width: 32 },
  lbPts: { color: colors.lime, fontFamily: fonts.extraBold, fontSize: 15 },
  composer: { flexDirection: 'row', gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 8, alignItems: 'center' },
  composerInput: { flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 13, paddingHorizontal: 6 },
  sendBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  feedCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, gap: 8 },
  feedTxt: { color: colors.textSoft, fontFamily: fonts.regular, fontSize: 13 },
  reactPill: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  reactTxt: { color: colors.textSoft, fontFamily: fonts.semiBold, fontSize: 11.5 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, gap: 14 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { color: colors.text, fontFamily: fonts.extraBold, fontSize: 18 },
  input: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderBright, borderRadius: 12, padding: 13, color: colors.text, fontFamily: fonts.medium, fontSize: 14 },
  counter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, paddingVertical: 14 },
  cntBtn: { width: 50, height: 50, borderRadius: 14, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.borderBright, alignItems: 'center', justifyContent: 'center' },
  cntVal: { color: colors.lime, fontFamily: fonts.extraBold, fontSize: 44 },
});
