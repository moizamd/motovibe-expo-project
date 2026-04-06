import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  bg: '#131313',
  surfaceLow: '#1c1b1b',
  surfaceMid: '#201f1f',
  surfaceHigh: '#2a2a2a',
  orange: '#ff6600',
  orangeSoft: '#ffb596',
  text: '#e5e2e1',
  muted: '#7a7370',
  outline: '#aa8a7d',
  divider: '#2a2a2a',
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
const PROFILE = {
  operatorId: 'OPERATOR_042',
  name: 'Alex Rivera',
  badge: 'ELITE',
  location: 'Ladakh, India',
  bloodGroup: 'O+',
  followers: '12.4K',
  following: '348',
  coverImage: require('@/assets/images/rossi-background.jpg'),
  riderImage: require('@/assets/images/profile pic2.webp'),
  stats: {
    totalKm: '24,850',
    hoursRidden: '1,402',
    squadRides: '142',
  },
};

const GARAGE = [
  {
    id: '1', nickname: 'THE BEAST 3.0', model: 'KTM Super Duke R',
    year: '2023', color: 'Carbon/Org', mileage: '4,200 KM', primary: true,
    hp: '208', torque: '123',
    image: require('@/assets/images/superduke r.jpg'),
  },
  {
    id: '2', nickname: 'SILVER GHOST', model: 'Triumph Thruxton',
    year: '2018', color: 'Raw Steel', mileage: '12,850 KM', primary: false,
    hp: '97', torque: '112',
    image: require('@/assets/images/Triumph-Thruxton-RS-67.jpg'),
  },
];

const MISSIONS = [
  { id: '1', title: 'Khardung La Ascent', date: 'MON · 06:14', distance: '387', elevation: '+2,400M', duration: '6:12:00', xp: '+420 XP', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=80' },
  { id: '2', title: 'Pangong Lake Loop', date: 'SAT · 05:30', distance: '212', elevation: '+3,100M', duration: '8:45:00', xp: '+380 XP', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&q=80' },
  { id: '3', title: 'Goa Coastal Sweep', date: 'FRI · 07:00', distance: '156', elevation: '+340M', duration: '3:22:00', xp: '+210 XP', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&q=80' },
];

const POSTS = [
  { id: '1', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&q=80' },
  { id: '2', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=80' },
  { id: '3', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=80' },
  { id: '4', image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=300&q=80' },
  { id: '5', image: 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=300&q=80' },
  { id: '6', image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=300&q=80' },
];

const TABS = ['GARAGE', 'RIDE LOG', 'POSTS'] as const;
type TabType = typeof TABS[number];

// ─── Stat Block ───────────────────────────────────────────────────────────────
function StatBlock({ icon, value, unit, label, highlight }: { icon: string; value: string; unit: string; label: string; highlight?: boolean }) {
  return (
    <View style={styles.statBlock}>
      <View style={styles.statValueRow}>
        <Text style={[styles.statValue, highlight && { color: C.orange }]}>{value}</Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ─── Mission Card ─────────────────────────────────────────────────────────────
function MissionCard({ item }: { item: typeof MISSIONS[0] }) {
  return (
    <TouchableOpacity style={styles.missionCard} activeOpacity={0.8}>
      <Image source={{ uri: item.image }} style={styles.missionThumb} resizeMode="cover" />
      <View style={styles.missionInfo}>
        <View style={styles.missionTopRow}>
          <Text style={styles.missionTitle} numberOfLines={1}>{item.title}</Text>
        </View>
        <Text style={styles.missionDate}>{item.date}</Text>
        <View style={styles.missionStats}>
          <View style={styles.missionStat}>
            <MaterialIcons name="straighten" size={11} color={C.orange} />
            <Text style={styles.missionStatText}>{item.distance} KM</Text>
          </View>
          <View style={styles.missionStat}>
            <MaterialIcons name="terrain" size={11} color={C.orange} />
            <Text style={styles.missionStatText}>{item.elevation}</Text>
          </View>
          <View style={styles.missionStat}>
            <MaterialIcons name="schedule" size={11} color={C.orange} />
            <Text style={styles.missionStatText}>{item.duration}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Garage Tab ───────────────────────────────────────────────────────────────
function GarageTab() {
  return (
    <View style={styles.sectionBlock}>

      {/* Horizontal scroll of bike cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.garageScroll} contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
        {GARAGE.map((bike) => (
          <TouchableOpacity key={bike.id} style={styles.bikeCard} activeOpacity={0.85} onPress={() => router.push({ pathname: '/bike-detail', params: { id: bike.id } })}>
            {/* Image */}
            <View style={styles.bikeImageWrap}>
              <Image source={typeof bike.image === 'string' ? { uri: bike.image } : bike.image} style={styles.bikeImage} />
              <LinearGradient colors={['transparent', C.surfaceLow]} style={StyleSheet.absoluteFillObject} />
              {/* HUD: Horsepower */}
              <View style={styles.hudTopLeft}>
                <Text style={styles.hudLabel}>HORSEPOWER</Text>
                <View style={styles.hudValueRow}>
                  <Text style={[styles.hudValue, { color: C.orange }]}>{bike.hp}</Text>
                  <Text style={styles.hudUnit}>BHP</Text>
                </View>
              </View>
              {/* HUD: Torque */}
              <View style={styles.hudTopRight}>
                <Text style={[styles.hudLabel, { textAlign: 'right' }]}>MAX TORQUE</Text>
                <View style={styles.hudValueRow}>
                  <Text style={styles.hudValue}>{bike.torque}</Text>
                  <Text style={styles.hudUnit}>NM</Text>
                </View>
              </View>
            </View>

            {/* Info */}
            <View style={styles.bikeInfo}>
              <Text style={styles.bikeModel}>{bike.model}</Text>
              <Text style={styles.bikeNickname}>{bike.nickname}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Add bike card */}
        <TouchableOpacity style={styles.addBikeCard}>
          <MaterialIcons name="add" size={28} color={C.orange} />
          <Text style={styles.addBikeText}>ADD UNIT</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('GARAGE');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" backgroundColor={C.bg} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Cover Photo ── */}
        <View style={styles.coverContainer}>
          <Image source={PROFILE.coverImage} style={styles.coverPhoto} />
          <LinearGradient
            colors={['transparent', 'rgba(19,19,19,0.7)']}
            style={StyleSheet.absoluteFillObject}
          />
          {/* Edit cover button */}
          <TouchableOpacity style={styles.editCoverBtn}>
            <MaterialIcons name="edit" size={22} color={C.orange} />
          </TouchableOpacity>
        </View>

        {/* ── Identity Row (rider pic overlaps cover) ── */}
        <View style={styles.identityRow}>
          {/* Rider portrait — overlaps cover photo */}
          <View style={{ position: 'relative' }}>
            <View style={styles.riderPortraitWrapper}>
              <Image source={PROFILE.riderImage} style={styles.riderPortrait} />
            </View>
            {/* Edit profile pic button */}
            <TouchableOpacity style={styles.editAvatarBtn}>
              <MaterialIcons name="edit" size={22} color={C.orange} />
            </TouchableOpacity>
          </View>

          {/* Info alongside portrait */}
          <View style={styles.identityInfo}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.operatorName}>{PROFILE.name}</Text>
              <Text style={styles.bloodGroupText}>[{PROFILE.bloodGroup}]</Text>
            </View>
            <View style={styles.locationRow}>
              <MaterialIcons name="location-on" size={12} color={C.orangeSoft} />
              <Text style={styles.locationText}>{PROFILE.location}</Text>
            </View>
          </View>

        </View>

        {/* ── Stats Dashboard ── */}
        <View style={styles.statsGrid}>
          <StatBlock icon="people" value={PROFILE.followers} unit="" label="FOLLOWERS" highlight />
          <StatBlock icon="person-add" value={PROFILE.following} unit="" label="FOLLOWING" />
          <StatBlock icon="add-road" value={PROFILE.stats.squadRides} unit="" label="RIDES" />
        </View>

        {/* ── Tab Switcher ── */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'GARAGE' && styles.tabBtnActive]}
            onPress={() => setActiveTab('GARAGE')}
          >
            <MaterialIcons name="two-wheeler" size={32} color={activeTab === 'GARAGE' ? C.orange : C.muted} />
          </TouchableOpacity>
          <View style={styles.tabDivider} />
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'RIDE LOG' && styles.tabBtnActive]}
            onPress={() => setActiveTab('RIDE LOG')}
          >
            <MaterialIcons name="route" size={24} color={activeTab === 'RIDE LOG' ? C.orange : C.muted} />
          </TouchableOpacity>
          <View style={styles.tabDivider} />
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'POSTS' && styles.tabBtnActive]}
            onPress={() => setActiveTab('POSTS')}
          >
            <MaterialIcons name="grid-on" size={24} color={activeTab === 'POSTS' ? C.orange : C.muted} />
          </TouchableOpacity>
        </View>

        {/* ── Tab Content ── */}
        {activeTab === 'RIDE LOG' && (
          <View style={styles.sectionBlock}>
            <View style={styles.missionGrid}>
              {MISSIONS.map(m => <MissionCard key={m.id} item={m} />)}
            </View>
            <TouchableOpacity style={styles.viewAllBtn}>
              <Text style={styles.viewAllText}>VIEW ALL MISSIONS</Text>
              <MaterialIcons name="arrow-forward" size={14} color={C.orange} />
            </TouchableOpacity>
          </View>
        )}
        {activeTab === 'GARAGE' && <GarageTab />}
        {activeTab === 'POSTS' && (
          <View style={styles.postsGrid}>
            {POSTS.map(post => (
              <TouchableOpacity key={post.id} style={styles.postCell} activeOpacity={0.8}>
                <Image source={{ uri: post.image }} style={styles.postImage} />
              </TouchableOpacity>
            ))}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  headerTitle: { fontSize: 13, fontWeight: '800', color: C.text, letterSpacing: 2 },
  headerSub: { fontSize: 9, color: C.orange, letterSpacing: 1.5, marginTop: 2 },
  headerRight: { flexDirection: 'row', gap: 6 },
  headerBtn: {
    width: 36, height: 36, borderRadius: 4,
    backgroundColor: C.surfaceLow, alignItems: 'center', justifyContent: 'center',
  },

  // Cover
  coverContainer: { height: 200, position: 'relative' },
  coverPhoto: { width: '100%', height: '100%' },
  editCoverBtn: {
    position: 'absolute', bottom: 10, right: 10,
    width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center',
  },
  editAvatarBtn: {
    position: 'absolute', bottom: 6, right: -10,
    width: 26, height: 26,
    alignItems: 'center', justifyContent: 'center',
  },

  // Identity row
  identityRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 12,
    gap: 12,
    alignItems: 'flex-end',
    marginTop: -80,
  },
  riderPortraitWrapper: {
    width: 110, height: 160,
    borderRadius: 4,
  },
  riderPortrait: { width: '100%', height: '100%', resizeMode: 'cover' },
  identityInfo: { flex: 1, justifyContent: 'flex-end', paddingBottom: 18, paddingLeft: 10, gap: 5 },
  operatorIdRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 3 },
  operatorId: { fontSize: 9, fontWeight: '700', color: C.orange, letterSpacing: 2 },
  operatorName: { fontSize: 26, fontFamily: 'BebasNeue_400Regular', color: C.text, letterSpacing: 2 },
  followColumn: {
    justifyContent: 'flex-end', gap: 6, paddingBottom: 4, alignItems: 'stretch',
  },
  followStat: {
    alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12,
    backgroundColor: C.surfaceLow, borderRadius: 6,
    borderWidth: 1, borderColor: C.divider, minWidth: 72,
  },
  followCount: { fontSize: 15, fontWeight: '900', color: C.text },
  followCountHighlight: { fontSize: 15, fontWeight: '900', color: C.orange },
  followLabel: { fontSize: 8, fontWeight: '700', color: C.muted, letterSpacing: 1.2 },
  followDivider: { width: 32, height: 1, backgroundColor: C.divider },
  bloodGroupBadge: {
    backgroundColor: '#8b0000', borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  bloodGroupText: { fontSize: 22, fontFamily: 'BebasNeue_400Regular', color: 'rgba(220,30,30,0.9)', letterSpacing: 2 },
  eliteBadgeRow: { marginTop: 4, marginBottom: 4 },
  eliteBadge: {
    alignSelf: 'flex-start',
    backgroundColor: C.orange, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 2,
  },
  eliteBadgeText: { fontSize: 8, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  locationText: { fontSize: 11, color: C.orangeSoft },

  // Stats Dashboard
  statsGrid: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: 12, gap: 8,
  },
  statBlock: {
    flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4,
    backgroundColor: C.surfaceLow, borderRadius: 6,
    borderWidth: 1, borderColor: C.divider,
    gap: 4,
  },
  statIconRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statLabel: { fontSize: 8, fontWeight: '700', color: C.muted, letterSpacing: 1.2, textAlign: 'center' },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  statValue: { fontSize: 20, fontWeight: '900', color: C.text },
  statUnit: { fontSize: 9, fontWeight: '700', color: C.orange },
  statsVertDivider: { width: 1, backgroundColor: C.divider, marginVertical: 4 },

  // Tabs
  tabRow: {
    flexDirection: 'row', marginTop: 16,
    borderBottomWidth: 1, borderBottomColor: C.divider,
    marginHorizontal: 16,
  },
  tabBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 10, gap: 4,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: C.orange },
  tabDivider: { width: 1, height: 24, backgroundColor: C.divider, alignSelf: 'center' },
  tabText: { fontSize: 14, fontWeight: '700', letterSpacing: 1.5, color: C.muted },
  tabTextActive: { color: C.text },

  // Section
  sectionBlock: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  sectionTitle: { fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 2 },

  // Mission Card
  missionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  missionCard: {
    width: (W - 52) / 2,
    backgroundColor: C.surfaceLow, borderRadius: 8,
    overflow: 'hidden',
  },
  missionThumb: { width: '100%', height: 100 },
  missionInfo: { padding: 10, gap: 6 },
  missionTopRow: { flexDirection: 'row', alignItems: 'center' },
  missionTitle: { fontSize: 12, fontWeight: '800', color: C.text, flex: 1, lineHeight: 16 },
  missionXp: { fontSize: 10, fontWeight: '700', color: C.orange, letterSpacing: 0.5 },
  missionDate: { fontSize: 10, color: C.muted, letterSpacing: 0.5 },
  missionStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  missionStat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  missionStatText: { fontSize: 10, color: C.text, fontWeight: '600' },

  viewAllBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, marginTop: 4,
    borderWidth: 1, borderColor: C.divider, borderRadius: 4,
  },
  viewAllText: { fontSize: 11, fontWeight: '700', color: C.orange, letterSpacing: 1.5 },

  // Garage
  garageHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  garageTitle: { fontSize: 16, fontWeight: '900', color: C.text, letterSpacing: 1 },
  slotsBadge: { backgroundColor: C.surfaceHigh, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  slotsBadgeText: { fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 1 },
  garageScroll: { marginHorizontal: -16, paddingHorizontal: 16 },

  bikeCard: {
    width: W - 80, borderRadius: 12, overflow: 'hidden',
    backgroundColor: C.surfaceLow,
  },
  bikeCardDim: { opacity: 0.6 },
  bikeImageWrap: { height: 200, position: 'relative', overflow: 'hidden' },
  bikeImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  hudTopLeft: { position: 'absolute', top: 10, left: 12 },
  hudTopRight: { position: 'absolute', top: 10, right: 12, alignItems: 'flex-end' },
  hudLabel: { fontSize: 9, fontWeight: '700', color: C.orange, letterSpacing: 2, textTransform: 'uppercase' },
  hudValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  hudValue: { fontSize: 32, fontFamily: 'BebasNeue_400Regular', color: C.text },
  hudUnit: { fontSize: 11, fontWeight: '700', color: C.muted },
  primaryBadge: {
    position: 'absolute', bottom: 10, right: 10,
    backgroundColor: C.orange, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4,
  },
  primaryBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
  bikeInfo: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10 },
  bikeModel: { fontSize: 13, fontWeight: '700', color: C.orange, letterSpacing: 2, textTransform: 'uppercase' },
  bikeNickname: { fontSize: 28, fontFamily: 'BebasNeue_400Regular', color: C.text, letterSpacing: 2, marginTop: 2 },
  bikeStatsRow: {
    flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.divider, paddingTop: 10, gap: 8,
  },
  bikeStat: { flex: 1 },
  bikeStatLabel: { fontSize: 8, fontWeight: '700', color: C.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2 },
  bikeStatValue: { fontSize: 12, fontWeight: '700', color: C.text },
  bikeStatDivider: { width: 1, backgroundColor: C.divider },

  addBikeCard: {
    width: 90, borderRadius: 12, borderWidth: 1, borderColor: C.orange,
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 6,
    minHeight: 160,
  },
  addBikeText: { fontSize: 10, fontWeight: '800', color: C.orange, letterSpacing: 1.5 },

  // Posts grid
  postsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 },
  postCell: { width: (W - 4) / 3, height: (W - 4) / 3, margin: 1 },
  postImage: { width: '100%', height: '100%', resizeMode: 'cover' },
});
