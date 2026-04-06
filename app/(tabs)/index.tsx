import { MaterialIcons, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  bg: '#131313',
  surfaceLow: '#1c1b1b',
  surfaceHigh: '#2a2a2a',
  orange: '#ff6600',
  green: '#22c55e',
  text: '#e5e2e1',
  muted: '#7a7370',
  onOrange: '#ffffff',
  divider: '#222020',
};

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Mock Data ────────────────────────────────────────────────────────────────
const STORIES = [
  { id: '0', name: 'Your Story', live: false, isMe: true, image: null },
  { id: '1', name: 'operator_042', live: true,  image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=120&q=80' },
  { id: '2', name: 'spiti_rider',  live: true,  image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=120&q=80' },
  { id: '3', name: 'goa_loop',     live: false, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=120&q=80' },
  { id: '4', name: 'manali_moto',  live: true,  image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=120&q=80' },
  { id: '5', name: 'coorg_run',    live: false, image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=120&q=80' },
];

const POSTS = [
  {
    id: '1',
    operator: 'operator_042',
    badge: 'ELITE',
    location: 'Leh Pass · Sector 7',
    timestamp: '2 hours ago',
    title: 'KHARDUNG LA STRIKE',
    caption: 'Pushed the beast to its limits through the highest motorable pass. Clean lines, zero traffic, pure adrenaline.',
    stats: { speed: '142 KM/H', distance: '387 KM', elevation: '+2,400 M', duration: '6H 12M' },
    likes: 214,
    comments: 38,
    liked: false,
    saved: false,
    status: 'COMPLETED',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
  },
  {
    id: '2',
    operator: 'operator_117',
    badge: 'PRO',
    location: 'Spiti Valley · Sector 3',
    timestamp: '5 hours ago',
    title: 'SPITI VALLEY TRAVERSE',
    caption: 'High altitude recon complete. The valley never gets old — every pass tells a different story.',
    stats: { speed: '98 KM/H', distance: '212 KM', elevation: '+3,100 M', duration: '8H 45M' },
    likes: 187,
    comments: 52,
    liked: true,
    saved: false,
    status: 'COMPLETED',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  },
  {
    id: '3',
    operator: 'operator_088',
    badge: 'ELITE',
    location: 'Goa · Sector 1',
    timestamp: '1 day ago',
    title: 'GOA COASTAL LOOP',
    caption: 'Coastal recon. Salt air, open roads, and a sunset that hits different on two wheels.',
    stats: { speed: '167 KM/H', distance: '156 KM', elevation: '+340 M', duration: '3H 22M' },
    likes: 341,
    comments: 74,
    liked: false,
    saved: true,
    status: 'IN PROGRESS',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  },
];

// ─── Header ───────────────────────────────────────────────────────────────────
function Header() {
  return (
    <View style={styles.header}>
      <Text style={styles.logo}>
        <Text style={styles.logoMoto}>MOTO</Text>
        <Text style={styles.logoVibe}>VIBE</Text>
      </Text>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.iconBtn}>
          <MaterialIcons name="add-box" size={26} color={C.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <MaterialIcons name="notifications-none" size={26} color={C.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <MaterialIcons name="send" size={24} color={C.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Stories ──────────────────────────────────────────────────────────────────
function Stories() {
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storiesRow}
      >
        {STORIES.map((s) => (
          <TouchableOpacity key={s.id} style={styles.storyItem} activeOpacity={0.8} onPress={s.isMe ? () => router.push('/create-story') : undefined}>
            <View style={styles.storyRingWrapper}>
              <LinearGradient
                colors={['#ff6600', '#ff9a00', '#ffcc00']}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.storyGradientBorder}
              >
                <View style={styles.storyInner}>
                  {s.isMe ? (
                    <View style={styles.storyAddContainer}>
                      <MaterialIcons name="add" size={28} color={C.orange} />
                    </View>
                  ) : (
                    <Image source={{ uri: s.image! }} style={styles.storyThumb} />
                  )}
                </View>
              </LinearGradient>
              {s.live && (
                <View style={styles.helmetBadge}>
                  <MaterialIcons name="sports-motorsports" size={14} color="#ffffff" style={{ transform: [{ scaleX: -1 }] }} />
                </View>
              )}
            </View>
            <Text style={styles.storyName} numberOfLines={1}>
              {s.isMe ? 'Your Story' : s.name.replace('_', '_\u200b')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.divider} />
    </View>
  );
}

// ─── Post ─────────────────────────────────────────────────────────────────────
function Post({ item }: { item: typeof POSTS[0] }) {
  const [liked, setLiked] = React.useState(item.liked);
  const [saved, setSaved] = React.useState(item.saved);
  const likeCount = item.likes + (liked && !item.liked ? 1 : !liked && item.liked ? -1 : 0);
  const fireScale = useSharedValue(1);
  const fireAnimStyle = useAnimatedStyle(() => ({ transform: [{ scale: fireScale.value }] }));

  const handleLike = () => {
    setLiked(!liked);
    fireScale.value = withSequence(
      withSpring(1.4, { damping: 20, stiffness: 400, mass: 0.5 }),
      withSpring(1, { damping: 20, stiffness: 400, mass: 0.5 })
    );
  };
  const isInProgress = item.status === 'IN PROGRESS';

  return (
    <View style={styles.post}>
      {/* Full-width Image with header overlaid */}
      <View style={styles.postImageContainer}>
        <Image
          source={{ uri: item.image }}
          style={styles.postImage}
          resizeMode="cover"
        />
        {/* Fade gradient top */}
        <LinearGradient
          colors={['rgba(0,0,0,0.72)', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0)']}
          locations={[0, 0.4, 0.75, 1]}
          style={styles.imageTopGradient}
        />

        {/* Post Header overlaid on image */}
        <View style={styles.postHeader}>
          <View style={styles.postHeaderLeft}>
            <View style={styles.postAvatar}>
              <Text style={styles.postAvatarText}>
                {item.operator[0].toUpperCase()}
              </Text>
            </View>
            <View>
              <View style={styles.postNameRow}>
                <Text style={styles.postUsername}>{item.operator}</Text>
                <View style={styles.badgePill}>
                  <Text style={styles.badgePillText}>{item.badge}</Text>
                </View>
              </View>
              <Text style={styles.postLocation}>{item.location}</Text>
            </View>
          </View>
          <TouchableOpacity>
            <MaterialIcons name="more-horiz" size={22} color={C.text} />
          </TouchableOpacity>
        </View>

      </View>

      {/* Action Row */}
      <View style={styles.actionRow}>
        <View style={styles.actionLeft}>
          <TouchableOpacity onPress={handleLike} style={styles.actionBtnCol}>
            <Animated.View style={fireAnimStyle}>
              <MaterialIcons
                name="local-fire-department"
                size={26}
                color={liked ? C.orange : C.text}
              />
            </Animated.View>
            <Text style={[styles.actionCount, liked && styles.actionCountActive]}>{likeCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtnCol}>
            <Ionicons name="chatbox" size={26} color={C.text} style={{ opacity: 0.85 }} />
            <Text style={styles.actionCount}>{item.comments}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtnCol}>
            <MaterialCommunityIcons name="share-variant-outline" size={26} color={C.text} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => setSaved(!saved)}>
          <MaterialCommunityIcons
            name={saved ? 'flag' : 'flag-outline'}
            size={26}
            color={saved ? C.orange : C.text}
          />
        </TouchableOpacity>
      </View>



      {/* Caption */}
      <View style={styles.captionRow}>
        <Text style={styles.captionText}>
          <Text style={styles.captionUsername}>{item.operator} </Text>
          <Text style={styles.captionTitle}>{item.title} </Text>
          <Text style={styles.captionBody}>{item.caption}</Text>
        </Text>
      </View>

      {/* Comments */}
      <TouchableOpacity style={styles.postMeta}>
        <Text style={styles.commentsLink}>View all {item.comments} comments</Text>
      </TouchableOpacity>

      {/* Timestamp */}
      <View style={styles.postMeta}>
        <Text style={styles.timestampText}>{item.timestamp}</Text>
      </View>

      <View style={styles.divider} />
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function MissionFeedScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" backgroundColor={C.bg} />
      <Header />
      <FlatList
        data={POSTS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Post item={item} />}
        ListHeaderComponent={<Stories />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feedList}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: C.bg,
  },
  logo: {
    fontSize: 24,
    letterSpacing: 3,
  },
  logoMoto: {
    fontFamily: 'SpaceGrotesk_700Bold',
    color: C.text,
  },
  logoVibe: {
    fontFamily: 'SpaceGrotesk_700Bold',
    color: C.orange,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: { padding: 4 },

  // Stories
  storiesRow: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 8,
  },
  storyItem: {
    alignItems: 'center',
    width: 88,
  },
  storyRingWrapper: {
    position: 'relative',
    marginBottom: 5,
  },
  storyGradientBorder: {
    width: 84,
    height: 84,
    borderRadius: 12,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyInner: {
    width: 78,
    height: 78,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: C.bg,
  },
  storyThumb: {
    width: '100%',
    height: '100%',
  },
  helmetBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.bg,
  },
  storyAddContainer: {
    flex: 1,
    backgroundColor: C.surfaceLow,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyName: {
    fontSize: 12,
    color: C.text,
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 80,
  },
  livePill: {
    backgroundColor: C.orange,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 3,
    marginTop: 2,
  },
  livePillText: {
    fontSize: 8,
    fontWeight: '800',
    color: C.onOrange,
    letterSpacing: 1,
  },

  divider: {
    height: 1,
    backgroundColor: C.divider,
  },

  feedList: { paddingBottom: 32 },

  // Post
  post: { backgroundColor: C.bg },

  postHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    zIndex: 2,
  },
  postHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postAvatar: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: C.surfaceHigh,
    borderWidth: 2,
    borderColor: C.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAvatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: C.orange,
  },
  postNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postUsername: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text,
  },
  badgePill: {
    backgroundColor: C.orange,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  badgePillText: {
    fontSize: 8,
    fontWeight: '800',
    color: C.onOrange,
    letterSpacing: 0.8,
  },
  postLocation: {
    fontSize: 11,
    color: C.muted,
    marginTop: 1,
  },

  // Image
  postImageContainer: {
    position: 'relative',
    width: SCREEN_W,
    height: SCREEN_W,
  },
  imageTopGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
    zIndex: 1,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  statusTag: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.orange,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 3,
  },
  statusTagActive: {
    backgroundColor: 'rgba(19,19,19,0.85)',
    borderWidth: 1,
    borderColor: C.orange,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.orange,
  },
  statusTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: C.onOrange,
    letterSpacing: 1.2,
  },

  // Actions
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 4,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  actionBtn: { padding: 4 },
  actionBtnCol: {
    alignItems: 'center',
    width: 36,
    gap: 3,
  },
  actionCount: {
    fontSize: 11,
    fontWeight: '600',
    color: C.muted,
  },
  actionCountActive: {
    color: C.orange,
  },

  // Stats strip
  statsStrip: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.surfaceLow,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 3,
  },
  statChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: C.text,
    letterSpacing: 0.3,
  },

  // Meta
  postMeta: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 2,
  },
  likesText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text,
  },
  captionRow: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 2,
  },
  captionText: {
    fontSize: 13,
    color: C.text,
    lineHeight: 19,
  },
  captionUsername: {
    fontWeight: '700',
    color: C.text,
  },
  captionTitle: {
    fontWeight: '700',
    color: C.orange,
  },
  captionBody: {
    fontWeight: '400',
    color: C.text,
    opacity: 0.85,
  },
  commentsLink: {
    fontSize: 13,
    color: C.muted,
  },
  timestampText: {
    fontSize: 10,
    color: C.muted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 2,
    marginBottom: 10,
  },
});
