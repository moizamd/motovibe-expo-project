import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

const C = {
  bg: '#131313',
  surfaceLow: '#1c1b1b',
  surfaceMid: '#201f1f',
  surfaceHigh: '#2a2a2a',
  orange: '#ff6600',
  orangeSoft: '#ffb596',
  orangeDim: 'rgba(255,102,0,0.15)',
  text: '#e5e2e1',
  muted: '#7a7370',
  divider: '#2a2a2a',
};

type MediaItem  = { id: string; type: 'photo' | 'video'; url: string; duration?: string };
type MediaFilter = 'ALL' | 'PHOTOS' | 'VIDEOS';
type SpecEntry   = { id: string; label: string; value: string };

// Full bike catalogue — mirrors explore.tsx data + extra detail fields
const BIKES: Record<string, {
  nickname: string; model: string; year: string; color: string;
  mileage: string; hp: string; torque: string; image: string | number;
  odometer: string; rideTime: string; topSpeed: string;
  fuelAvg: string; rideCount: string; serviceDue: string;
  mods: SpecEntry[];
  media: MediaItem[];
}> = {
  '1': {
    nickname: 'THE BEAST 3.0', model: 'KTM Super Duke R',
    year: '2023', color: 'Carbon/Org', mileage: '4,200 KM',
    hp: '208', torque: '123', image: require('@/assets/images/superduke r.jpg'),
    odometer: '4,200', rideTime: '186', topSpeed: '282', fuelAvg: '6.4', rideCount: '142', serviceDue: '12D',
    mods: [
      { id: 'mod1', label: 'Exhaust',    value: 'Akrapovic Slip-on' },
      { id: 'mod2', label: 'Suspension', value: 'WP APEX Pro' },
      { id: 'mod3', label: 'Tyres',      value: 'Michelin Power GP2' },
      { id: 'mod4', label: 'ECU',        value: 'Dynojet PCV Flash' },
    ],
    media: [
      { id: 'm1', type: 'photo', url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80' },
      { id: 'm2', type: 'video', url: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&q=80', duration: '2:34' },
      { id: 'm3', type: 'photo', url: 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=600&q=80' },
      { id: 'm4', type: 'video', url: 'https://images.unsplash.com/photo-1525109096655-0b6c2fc1bbd2?w=600&q=80', duration: '1:18' },
      { id: 'm5', type: 'photo', url: 'https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=600&q=80' },
      { id: 'm6', type: 'photo', url: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=600&q=80' },
      { id: 'm7', type: 'video', url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', duration: '4:02' },
      { id: 'm8', type: 'photo', url: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&q=80' },
    ],
  },
  '2': {
    nickname: 'SILVER GHOST', model: 'Triumph Thruxton',
    year: '2018', color: 'Raw Steel', mileage: '12,850 KM',
    hp: '97', torque: '112', image: require('@/assets/images/Triumph-Thruxton-RS-67.jpg'),
    odometer: '12,850', rideTime: '524', topSpeed: '194', fuelAvg: '4.8', rideCount: '380', serviceDue: '45D',
    mods: [
      { id: 'mod1', label: 'Exhaust',    value: 'Triumph Scrambler Ti' },
      { id: 'mod2', label: 'Handlebars', value: 'LSL Clubman' },
      { id: 'mod3', label: 'Seat',       value: 'Bespoke Leather' },
    ],
    media: [
      { id: 'm1', type: 'photo', url: 'https://images.unsplash.com/photo-1474362609-5e98e38a8df7?w=800&q=80' },
      { id: 'm2', type: 'video', url: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=80', duration: '3:15' },
      { id: 'm3', type: 'photo', url: 'https://images.unsplash.com/photo-1516743619420-154b70a65fea?w=600&q=80' },
      { id: 'm4', type: 'photo', url: 'https://images.unsplash.com/photo-1547549082-6bc09f6e149?w=600&q=80' },
      { id: 'm5', type: 'video', url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80', duration: '0:58' },
      { id: 'm6', type: 'photo', url: 'https://images.unsplash.com/photo-1615172282427-9a57ef2d142e?w=600&q=80' },
    ],
  },
};

// ─── Mods Section ─────────────────────────────────────────────────────────────
function ModsSection({ bike }: { bike: typeof BIKES[string] }) {
  const [mods, setMods]         = useState<SpecEntry[]>(bike.mods);
  const [modalVisible, setModalVisible] = useState(false);
  const [draft, setDraft]       = useState<SpecEntry[]>(bike.mods);

  function openModal() {
    setDraft([...mods]);
    setModalVisible(true);
  }
  function saveModal() {
    setMods(draft.filter(m => m.label.trim() || m.value.trim()));
    setModalVisible(false);
  }
  function cancelModal() { setModalVisible(false); }

  function updateDraft(id: string, field: 'label' | 'value', val: string) {
    setDraft(prev => prev.map(m => m.id === id ? { ...m, [field]: val } : m));
  }
  function deleteDraft(id: string) {
    setDraft(prev => prev.filter(m => m.id !== id));
  }
  function addDraft() {
    setDraft(prev => [...prev, { id: `mod_${Date.now()}`, label: '', value: '' }]);
  }

  return (
    <View style={styles.specsSection}>
      {/* Header */}
      <View style={styles.specsHeader}>
        <View style={styles.specsHeaderLeft}>
          <MaterialIcons name="build" size={16} color={C.orange} />
          <Text style={[styles.specsSectionTitle, { color: C.text }]}>MODIFICATIONS</Text>
        </View>
        <TouchableOpacity style={styles.editToggleBtn} onPress={openModal} activeOpacity={0.75}>
          <MaterialIcons name="edit" size={22} color={C.orange} />
        </TouchableOpacity>
      </View>

      {/* Read-only list */}
      {mods.length === 0 ? (
        <View style={styles.noModsBox}>
          <MaterialIcons name="build-circle" size={28} color={C.muted} />
          <Text style={styles.noModsText}>No modifications added</Text>
        </View>
      ) : (
        <View style={styles.modsStack}>
          {mods.map((m, idx) => (
            <View key={m.id} style={styles.modCard}>
              <View style={styles.modAccent} />
              <View style={styles.modIndexBadge}>
                <Text style={styles.modIndexText}>{String(idx + 1).padStart(2, '0')}</Text>
              </View>
              <View style={styles.modViewRow}>
                <Text style={styles.modCardLabel}>{m.label}</Text>
                <Text style={styles.modCardValue}>{m.value}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── Bottom Sheet Modal ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={cancelModal}
      >
        <TouchableWithoutFeedback onPress={cancelModal}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalWrapper}
        >
          <View style={styles.modalSheet}>
            {/* Handle */}
            <View style={styles.modalHandle} />

            {/* Modal header */}
            <View style={styles.modalHeader}>
              <View style={styles.specsHeaderLeft}>
                <MaterialIcons name="build" size={16} color={C.orange} />
                <Text style={styles.modalTitle}>MODIFICATIONS</Text>
              </View>
              <TouchableOpacity onPress={cancelModal} style={styles.modalCloseBtn}>
                <MaterialIcons name="close" size={20} color={C.muted} />
              </TouchableOpacity>
            </View>

            {/* Scrollable mod rows */}
            <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {draft.map((m, idx) => (
                <View key={m.id} style={styles.modalModRow}>
                  <Text style={styles.modalModIndex}>{String(idx + 1).padStart(2, '0')}</Text>
                  <View style={styles.modalModFields}>
                    <TextInput
                      style={styles.modalInput}
                      value={m.label}
                      onChangeText={v => updateDraft(m.id, 'label', v)}
                      placeholder="Part name"
                      placeholderTextColor={C.muted}
                      selectionColor={C.orange}
                    />
                    <View style={styles.modalInputDivider} />
                    <TextInput
                      style={[styles.modalInput, { color: C.orangeSoft }]}
                      value={m.value}
                      onChangeText={v => updateDraft(m.id, 'value', v)}
                      placeholder="Details / brand"
                      placeholderTextColor={C.muted}
                      selectionColor={C.orange}
                    />
                  </View>
                  <TouchableOpacity onPress={() => deleteDraft(m.id)} style={styles.modalDeleteBtn}>
                    <MaterialIcons name="delete-outline" size={20} color="#c0392b" />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Add row */}
              <TouchableOpacity style={styles.modalAddBtn} onPress={addDraft} activeOpacity={0.75}>
                <MaterialIcons name="add-circle-outline" size={18} color={C.orange} />
                <Text style={styles.addModText}>ADD MODIFICATION</Text>
              </TouchableOpacity>

              <View style={{ height: 16 }} />
            </ScrollView>

            {/* Save button */}
            <TouchableOpacity style={styles.modalSaveBtn} onPress={saveModal} activeOpacity={0.85}>
              <MaterialIcons name="check" size={18} color="#fff" />
              <Text style={styles.modalSaveText}>SAVE CHANGES</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ─── Media Section ────────────────────────────────────────────────────────────
function MediaSection({ items: initialItems }: { items: MediaItem[] }) {
  const [filter, setFilter] = useState<MediaFilter>('ALL');
  const [allItems, setAllItems] = useState<MediaItem[]>(initialItems);

  function addAssets(assets: ImagePicker.ImagePickerAsset[]) {
    const newItems: MediaItem[] = assets.map(asset => ({
      id: `picked_${Date.now()}_${Math.random()}`,
      type: asset.type === 'video' ? 'video' : 'photo',
      url: asset.uri,
      duration: asset.duration
        ? `${Math.floor(asset.duration / 60)}:${String(Math.floor(asset.duration % 60)).padStart(2, '0')}`
        : undefined,
    }));
    setAllItems(prev => [...newItems, ...prev]);
  }

  async function pickFromLibrary() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 0.85,
    });
    if (!result.canceled) addAssets(result.assets);
  }

  async function pickFromCamera() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images', 'videos'],
      quality: 0.85,
    });
    if (!result.canceled) addAssets(result.assets);
  }


  const filtered = filter === 'ALL' ? allItems
    : filter === 'PHOTOS' ? allItems.filter(i => i.type === 'photo')
    : allItems.filter(i => i.type === 'video');

  const photoCount = allItems.filter(i => i.type === 'photo').length;
  const videoCount = allItems.filter(i => i.type === 'video').length;

  const filters: { key: MediaFilter; label: string }[] = [
    { key: 'ALL', label: `ALL  ${allItems.length}` },
    { key: 'PHOTOS', label: `PHOTOS  ${photoCount}` },
    { key: 'VIDEOS', label: `VIDEOS  ${videoCount}` },
  ];

  const featured = filtered[0];
  const rest = filtered.slice(1);
  // pair rest into rows of 2
  const rows: MediaItem[][] = [];
  for (let i = 0; i < rest.length; i += 2) {
    rows.push(rest.slice(i, i + 2));
  }

  return (
    <View style={styles.mediaSection}>
      {/* Header */}
      <View style={styles.mediaHeader}>
        <View style={styles.mediaHeaderLeft}>
          <MaterialIcons name="photo-library" size={16} color={C.orange} />
          <Text style={styles.mediaSectionTitle}>MEDIA</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity style={styles.mediaUploadBtn} activeOpacity={0.7} onPress={pickFromCamera}>
            <MaterialIcons name="camera-alt" size={18} color={C.orange} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.mediaUploadBtn} activeOpacity={0.7} onPress={pickFromLibrary}>
            <MaterialIcons name="add" size={18} color={C.orange} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterChipText, filter === f.key && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtered.length === 0 && (
        <View style={styles.emptyMedia}>
          <MaterialIcons name="photo-camera" size={32} color={C.muted} />
          <Text style={styles.emptyMediaText}>No {filter.toLowerCase()} yet</Text>
        </View>
      )}

      {/* Featured item — full width */}
      {featured && (
        <TouchableOpacity style={styles.featuredItem} activeOpacity={0.88}>
          <Image source={{ uri: featured.url }} style={styles.featuredImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.55)']}
            style={StyleSheet.absoluteFillObject}
          />
          {featured.type === 'video' && (
            <>
              <View style={styles.playBtnLarge}>
                <MaterialIcons name="play-arrow" size={32} color="#fff" />
              </View>
              <View style={styles.durationBadgeLarge}>
                <MaterialIcons name="videocam" size={11} color={C.orange} />
                <Text style={styles.durationText}>{featured.duration}</Text>
              </View>
            </>
          )}
          {featured.type === 'photo' && (
            <View style={styles.featuredPhotoTag}>
              <MaterialIcons name="photo" size={11} color={C.orange} />
              <Text style={styles.featuredPhotoTagText}>FEATURED</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* Grid rows */}
      {rows.map((row, ri) => (
        <View key={ri} style={styles.gridRow}>
          {row.map((item) => (
            <TouchableOpacity key={item.id} style={styles.gridCell} activeOpacity={0.85}>
              <Image source={{ uri: item.url }} style={styles.gridImage} />
              {item.type === 'video' && (
                <>
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.5)']}
                    style={StyleSheet.absoluteFillObject}
                  />
                  <View style={styles.playBtnSmall}>
                    <MaterialIcons name="play-arrow" size={20} color="#fff" />
                  </View>
                  <View style={styles.durationBadgeSmall}>
                    <Text style={styles.durationText}>{item.duration}</Text>
                  </View>
                </>
              )}
              {item.type === 'photo' && (
                <View style={styles.photoTypeTag}>
                  <MaterialIcons name="photo" size={10} color="rgba(255,255,255,0.7)" />
                </View>
              )}
            </TouchableOpacity>
          ))}
          {/* placeholder if row has only 1 item */}
          {row.length === 1 && <View style={[styles.gridCell, { backgroundColor: 'transparent' }]} />}
        </View>
      ))}


    </View>
  );
}

const BIKE_IDS = Object.keys(BIKES);

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function BikeDetail() {
  const { id: initialId } = useLocalSearchParams<{ id: string }>();
  const [currentId, setCurrentId] = useState(initialId ?? '1');
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scrollRef  = useRef<ScrollView>(null);

  const bike = BIKES[currentId];
  const currentIndex = BIKE_IDS.indexOf(currentId);
  const prevId = currentIndex > 0 ? BIKE_IDS[currentIndex - 1] : null;
  const nextId = currentIndex < BIKE_IDS.length - 1 ? BIKE_IDS[currentIndex + 1] : null;

  function navigateTo(targetId: string, fromLeft: boolean) {
    slideAnim.setValue(fromLeft ? -W : W);
    setCurrentId(targetId);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > 12,
    onPanResponderRelease: (_, g) => {
      if (g.dx < -60 && nextId) navigateTo(nextId, false);   // slides in from right
      else if (g.dx > 60 && prevId) navigateTo(prevId, true); // slides in from left
    },
  });

  if (!bike) return null;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Animated.View style={[{ flex: 1 }, { transform: [{ translateX: slideAnim }] }]}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} bounces={false}>

        {/* ── Hero ── */}
        <View style={styles.hero} {...panResponder.panHandlers}>
          <Image source={typeof bike.image === 'string' ? { uri: bike.image } : bike.image} style={styles.heroImage} />
          <LinearGradient
            colors={['transparent', 'rgba(19,19,19,0.6)', C.bg]}
            style={StyleSheet.absoluteFillObject}
          />

          {/* Back button */}
          <SafeAreaView edges={['top']} style={styles.topBar}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={20} color={C.text} />
            </TouchableOpacity>
          </SafeAreaView>

          {/* Swipe arrows */}
          {prevId && (
            <TouchableOpacity
              style={[styles.swipeArrow, styles.swipeArrowLeft]}
              onPress={() => navigateTo(prevId, true)}
            >
              <MaterialIcons name="chevron-left" size={28} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          )}
          {nextId && (
            <TouchableOpacity
              style={[styles.swipeArrow, styles.swipeArrowRight]}
              onPress={() => navigateTo(nextId, false)}
            >
              <MaterialIcons name="chevron-right" size={28} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          )}

          {/* Bike identity + dot indicators */}
          <View style={styles.heroBottom}>
            <Text style={styles.heroModel}>{bike.model}</Text>
            <Text style={styles.heroNickname}>{bike.nickname}</Text>
            <View style={styles.dotRow}>
              {BIKE_IDS.map((bid) => (
                <View key={bid} style={[styles.dot, bid === currentId && styles.dotActive]} />
              ))}
            </View>
          </View>
        </View>

        {/* ── Stats Box ── */}
        <View style={styles.statsBox}>
          {/* Row 1: Power | Torque | Year */}
          <View style={styles.statsInnerRow}>
            {[
              { label: 'POWER',  value: bike.hp,     unit: 'HP', highlight: true },
              { label: 'TORQUE', value: bike.torque,  unit: 'NM', highlight: false },
              { label: 'YEAR',   value: bike.year,    unit: '',   highlight: false },
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && <View style={styles.statsBoxDividerV} />}
                <View style={styles.statsBoxStat}>
                  <Text style={styles.statsRowLabel}>{item.label}</Text>
                  <View style={styles.statsRowValueRow}>
                    <Text style={[styles.statsRowValue, item.highlight && { color: C.orange }]}>{item.value}</Text>
                    {item.unit ? <Text style={styles.statsRowUnit}>{item.unit}</Text> : null}
                  </View>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Horizontal divider */}
          <View style={styles.statsBoxDividerH} />

          {/* Row 2: Top Speed | Rides | Ride Time */}
          <View style={styles.statsInnerRow}>
            {[
              { label: 'TOP SPEED', value: bike.topSpeed,  unit: 'KPH', highlight: false },
              { label: 'RIDES',     value: bike.rideCount, unit: '',     highlight: false },
              { label: 'RIDE TIME', value: bike.rideTime,  unit: 'HRS', highlight: false },
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && <View style={styles.statsBoxDividerV} />}
                <View style={styles.statsBoxStat}>
                  <Text style={styles.statsRowLabel}>{item.label}</Text>
                  <View style={styles.statsRowValueRow}>
                    <Text style={styles.statsRowValue}>{item.value}</Text>
                    {item.unit ? <Text style={styles.statsRowUnit}>{item.unit}</Text> : null}
                  </View>
                </View>
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* ── Modifications ── */}
        <ModsSection key={currentId} bike={bike} />

        {/* ── Media ── */}
        <MediaSection items={bike.media} />

        <View style={{ height: 48 }} />
      </ScrollView>
      </Animated.View>
    </View>
  );
}

const GRID_GAP = 6;
const GRID_CELL = (W - 32 - GRID_GAP) / 2;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // Hero
  hero: { height: 480, position: 'relative', justifyContent: 'flex-end' },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', resizeMode: 'cover' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  backBtn: {
    margin: 16, width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  heroBottom: { padding: 20, paddingBottom: 24, zIndex: 2 },
  swipeArrow: {
    position: 'absolute', top: '50%', marginTop: -22,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center', justifyContent: 'center',
    zIndex: 5,
  },
  swipeArrowLeft:  { left: 12 },
  swipeArrowRight: { right: 12 },
  dotRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive: { width: 18, backgroundColor: C.orange },
  heroModel: { fontSize: 11, fontWeight: '700', color: C.orange, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 },
  heroNickname: { fontSize: 36, fontFamily: 'BebasNeue_400Regular', color: C.text, letterSpacing: 2, lineHeight: 38 },
  heroPowerRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
  heroPowerStat: {},
  heroPowerLabel: { fontSize: 9, fontWeight: '700', color: C.muted, letterSpacing: 1.5, textTransform: 'uppercase' },
  heroPowerValue: { fontSize: 14, fontWeight: '700', color: C.text },
  heroDivider: { width: 1, height: 28, backgroundColor: C.divider },

  // Sections
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 },
  infoHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, marginTop: 24, marginBottom: -8,
  },
  infoSectionTitle: { fontSize: 12, fontWeight: '800', color: C.orange, letterSpacing: 2, textTransform: 'uppercase' },

  // Stats box
  statsBox: {
    marginHorizontal: 16, marginTop: 20,
    backgroundColor: C.surfaceLow, borderRadius: 14,
    overflow: 'hidden',
  },
  statsInnerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  statsBoxStat: { flex: 1, alignItems: 'center', gap: 4 },
  statsBoxDividerV: { width: 1, height: 40, backgroundColor: C.divider },
  statsBoxDividerH: { height: 1, backgroundColor: C.divider, marginHorizontal: 0 },
  statsRowValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  statsRowValue: { fontSize: 26, fontFamily: 'BebasNeue_400Regular', color: C.text },
  statsRowUnit: { fontSize: 10, fontWeight: '700', color: C.muted },
  statsRowLabel: { fontSize: 9, fontWeight: '700', color: C.muted, letterSpacing: 1.5, textTransform: 'uppercase' },

  // ─── Specs & Mods ───────────────────────────────────────────────────────────
  specsSection: { paddingHorizontal: 16, marginTop: 28 },
  specsHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16,
  },
  specsHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  specsSectionTitle: {
    fontSize: 12, fontWeight: '800', color: C.orange, letterSpacing: 2, textTransform: 'uppercase',
  },
  editToggleBtn: {
    width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center',
  },

  // Specs 2-col grid
  specsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 4 },
  specCard: {
    width: (W - 42) / 2,
    backgroundColor: C.surfaceLow, borderRadius: 12,
    padding: 14, gap: 6,
    borderWidth: 1, borderColor: C.divider,
  },
  specIconBadge: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: C.orangeDim,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 2,
  },
  specCardValue: {
    fontSize: 18, fontFamily: 'BebasNeue_400Regular', color: C.text, letterSpacing: 1,
  },
  specCardInput: {
    fontSize: 16, fontWeight: '700', color: C.text,
    borderBottomWidth: 1.5, borderBottomColor: C.orange,
    paddingBottom: 2,
  },
  specCardLabel: { fontSize: 9, fontWeight: '700', color: C.muted, letterSpacing: 1.5 },

  // Modifications
  modsSubHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18,
  },
  modsDividerLine: { flex: 1, height: 1, backgroundColor: C.divider },
  modsSubLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  modsSubLabel: { fontSize: 9, fontWeight: '700', color: C.muted, letterSpacing: 2 },
  noModsBox: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  noModsText: { fontSize: 12, color: C.muted, fontWeight: '600' },
  modsStack: { gap: 8 },
  modCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.surfaceLow, borderRadius: 10,
    overflow: 'hidden', minHeight: 60,
  },
  modAccent: { width: 3, alignSelf: 'stretch', backgroundColor: C.orange },
  modIndexBadge: {
    paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center',
  },
  modIndexText: {
    fontSize: 18, fontFamily: 'BebasNeue_400Regular', color: C.muted, letterSpacing: 1,
  },
  modViewRow: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    paddingVertical: 16, paddingRight: 14, justifyContent: 'space-between',
  },
  modCardLabel: { fontSize: 12, fontWeight: '800', color: C.text, letterSpacing: 0.5 },
  modCardValue: { fontSize: 12, fontWeight: '600', color: C.orangeSoft, textAlign: 'right', flex: 1, marginLeft: 8 },
  addModText: { fontSize: 11, fontWeight: '800', color: C.orange, letterSpacing: 1.5 },

  // ─── Media Picker ────────────────────────────────────────────────────────────
  mediaPickerOverlay: {
    flex: 1, flexDirection: 'column',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  mediaPickerSheet: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingBottom: 36,
  },
  mediaPickerHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 24, paddingVertical: 18,
    borderBottomWidth: 1, borderBottomColor: C.divider,
  },
  mediaPickerTitle: { fontSize: 13, fontWeight: '800', color: C.text, letterSpacing: 2 },
  mediaPickerOption: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    paddingHorizontal: 24, paddingVertical: 18,
  },
  mediaPickerIconWrap: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: C.orangeDim,
    alignItems: 'center', justifyContent: 'center',
  },
  mediaPickerOptionText: { flex: 1, gap: 3 },
  mediaPickerOptionTitle: { fontSize: 13, fontWeight: '800', color: C.text, letterSpacing: 1 },
  mediaPickerOptionSub: { fontSize: 11, color: C.muted },
  mediaPickerDivider: { height: 1, backgroundColor: C.divider, marginHorizontal: 24 },
  mediaPickerCancel: {
    marginHorizontal: 20, marginTop: 16, paddingVertical: 14,
    borderRadius: 10, backgroundColor: C.surfaceHigh, alignItems: 'center',
  },
  mediaPickerCancelText: { fontSize: 12, fontWeight: '800', color: C.muted, letterSpacing: 1.5 },

  // ─── Modal ───────────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalWrapper: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
  },
  modalSheet: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingBottom: 32,
    maxHeight: '85%',
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: C.surfaceHigh, alignSelf: 'center', marginTop: 12, marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: C.divider,
  },
  modalTitle: { fontSize: 14, fontWeight: '800', color: C.text, letterSpacing: 2 },
  modalCloseBtn: { padding: 4 },
  modalScroll: { paddingHorizontal: 20, paddingTop: 8 },
  modalModRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.surfaceLow, borderRadius: 12,
    marginTop: 10, padding: 14, gap: 12,
  },
  modalModIndex: {
    fontSize: 20, fontFamily: 'BebasNeue_400Regular', color: C.muted, letterSpacing: 1, width: 28,
  },
  modalModFields: { flex: 1, gap: 10 },
  modalInput: {
    fontSize: 14, fontWeight: '600', color: C.text,
    paddingVertical: 4,
  },
  modalInputDivider: { height: 1, backgroundColor: C.divider },
  modalDeleteBtn: { padding: 4 },
  modalAddBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center',
    marginTop: 14, paddingVertical: 14, borderRadius: 10,
    borderWidth: 1, borderColor: C.orange, borderStyle: 'dashed',
    backgroundColor: C.orangeDim,
  },
  modalSaveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 16, paddingVertical: 16, borderRadius: 12,
    backgroundColor: C.orange,
  },
  modalSaveText: { fontSize: 13, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },

  // ─── Media Section ───────────────────────────────────────────────────────────
  mediaSection: { paddingHorizontal: 16, marginTop: 28 },

  mediaHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14,
  },
  mediaHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mediaSectionTitle: { fontSize: 12, fontWeight: '800', color: C.text, letterSpacing: 2, textTransform: 'uppercase' },
  mediaUploadBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'transparent',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.orange,
  },

  // Filter chips
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: C.divider,
    backgroundColor: C.surfaceLow,
  },
  filterChipActive: { backgroundColor: C.orange, borderColor: C.orange },
  filterChipText: { fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 1 },
  filterChipTextActive: { color: '#fff' },

  // Empty state
  emptyMedia: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyMediaText: { fontSize: 12, color: C.muted, fontWeight: '600', letterSpacing: 1 },

  // Featured item
  featuredItem: {
    width: '100%', height: 220, borderRadius: 12, overflow: 'hidden',
    marginBottom: GRID_GAP, position: 'relative',
  },
  featuredImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  playBtnLarge: {
    position: 'absolute', top: '50%', left: '50%',
    transform: [{ translateX: -28 }, { translateY: -28 }],
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
  },
  durationBadgeLarge: {
    position: 'absolute', bottom: 12, right: 12,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 4,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  featuredPhotoTag: {
    position: 'absolute', bottom: 12, right: 12,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 4,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  featuredPhotoTagText: { fontSize: 9, fontWeight: '700', color: C.orange, letterSpacing: 1.5 },

  // Grid
  gridRow: { flexDirection: 'row', gap: GRID_GAP, marginBottom: GRID_GAP },
  gridCell: {
    width: GRID_CELL, height: GRID_CELL * 0.75,
    borderRadius: 10, overflow: 'hidden',
    backgroundColor: C.surfaceLow, position: 'relative',
  },
  gridImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  playBtnSmall: {
    position: 'absolute', top: '50%', left: '50%',
    transform: [{ translateX: -18 }, { translateY: -18 }],
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)',
  },
  durationBadgeSmall: {
    position: 'absolute', bottom: 6, right: 6,
    backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 3,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  durationText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  photoTypeTag: {
    position: 'absolute', top: 6, right: 6,
  },
});
