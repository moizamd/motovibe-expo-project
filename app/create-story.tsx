import { MaterialIcons, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, CameraType, CameraMode, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState, useEffect } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

const C = {
  bg: '#131313',
  surfaceLow: '#1c1b1b',
  surfaceHigh: '#2a2a2a',
  orange: '#ff6600',
  text: '#e5e2e1',
  muted: '#7a7370',
  white: '#ffffff',
};

// ─── Gallery Thumbnail ────────────────────────────────────────────────────────
function GalleryThumb({ asset, onPress }: { asset: MediaLibrary.Asset; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.thumbBtn}>
      <Image source={{ uri: asset.uri }} style={styles.thumb} />
      {asset.mediaType === 'video' && (
        <View style={styles.videoBadge}>
          <MaterialIcons name="play-arrow" size={12} color={C.white} />
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CreateStoryScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<'off' | 'on'>('off');
  const [mode, setMode] = useState<CameraMode>('picture');
  const [capturedMedia, setCapturedMedia] = useState<string | null>(null);
  const [galleryAssets, setGalleryAssets] = useState<MediaLibrary.Asset[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const cameraRef = useRef<CameraView>(null);

  // Request permissions on mount
  useEffect(() => {
    (async () => {
      if (!cameraPermission?.granted) await requestCameraPermission();
      if (!micPermission?.granted) await requestMicPermission();
      if (!mediaPermission?.granted) {
        const { granted } = await requestMediaPermission();
        if (granted) loadGallery();
      } else {
        loadGallery();
      }
    })();
  }, []);

  const loadGallery = async () => {
    const { assets } = await MediaLibrary.getAssetsAsync({
      first: 20,
      sortBy: MediaLibrary.SortBy.creationTime,
      mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
    });
    setGalleryAssets(assets);
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
    if (photo) setCapturedMedia(photo.uri);
  };

  const startRecording = async () => {
    if (!cameraRef.current || isRecording) return;
    setIsRecording(true);
    const video = await cameraRef.current.recordAsync({ maxDuration: 15 });
    if (video) setCapturedMedia(video.uri);
    setIsRecording(false);
  };

  const stopRecording = () => {
    cameraRef.current?.stopRecording();
    setIsRecording(false);
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      quality: 1,
    });
    if (!result.canceled) setCapturedMedia(result.assets[0].uri);
  };

  const handleShutterPress = () => {
    if (mode === 'picture') {
      takePicture();
    } else {
      if (isRecording) stopRecording();
      else startRecording();
    }
  };

  // ── Preview Screen ──────────────────────────────────────────────────────────
  if (capturedMedia) {
    return (
      <View style={styles.previewContainer}>
        <StatusBar style="light" hidden />
        <Image source={{ uri: capturedMedia }} style={styles.previewImage} resizeMode="cover" />

        {/* Top actions */}
        <SafeAreaView style={styles.previewTop} edges={['top']}>
          <TouchableOpacity onPress={() => setCapturedMedia(null)} style={styles.previewTopBtn}>
            <MaterialIcons name="close" size={28} color={C.white} />
          </TouchableOpacity>
          <View style={styles.previewTopRight}>
            <TouchableOpacity style={styles.previewToolBtn}>
              <MaterialIcons name="text-fields" size={26} color={C.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.previewToolBtn}>
              <MaterialIcons name="edit" size={24} color={C.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.previewToolBtn}>
              <MaterialIcons name="emoji-emotions" size={26} color={C.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.previewToolBtn}>
              <MaterialIcons name="music-note" size={26} color={C.white} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {/* Bottom actions */}
        <View style={styles.previewBottom}>
          <TouchableOpacity style={styles.previewSaveBtn} onPress={() => Alert.alert('Saved to gallery')}>
            <MaterialIcons name="download" size={22} color={C.white} />
            <Text style={styles.previewSaveBtnText}>Save</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareStoryBtn}
            onPress={() => {
              Alert.alert('Posted!', 'Your story has been shared.');
              router.back();
            }}
          >
            <Text style={styles.shareStoryBtnText}>Share to Story</Text>
            <MaterialIcons name="arrow-forward" size={20} color={C.white} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Camera Screen ───────────────────────────────────────────────────────────
  if (!cameraPermission?.granted) {
    return (
      <View style={styles.permissionContainer}>
        <StatusBar style="light" />
        <MaterialIcons name="camera-alt" size={56} color={C.muted} />
        <Text style={styles.permissionText}>Camera access needed</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestCameraPermission}>
          <Text style={styles.permissionBtnText}>Allow Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={styles.permissionBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden />

      {/* Camera */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        flash={flash}
        mode={mode}
      />

      {/* Top Bar */}
      <SafeAreaView style={styles.topBar} edges={['top']}>
        <TouchableOpacity onPress={() => router.back()} style={styles.topBtn}>
          <MaterialIcons name="close" size={28} color={C.white} />
        </TouchableOpacity>
        <View style={styles.topRight}>
          <TouchableOpacity
            style={styles.topBtn}
            onPress={() => setFlash(flash === 'off' ? 'on' : 'off')}
          >
            <Ionicons
              name={flash === 'on' ? 'flash' : 'flash-off'}
              size={24}
              color={flash === 'on' ? C.orange : C.white}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topBtn}>
            <MaterialIcons name="timer" size={24} color={C.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topBtn}>
            <MaterialIcons name="tune" size={24} color={C.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Side Tools */}
      <View style={styles.sideTools}>
        <TouchableOpacity
          style={styles.sideBtn}
          onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
        >
          <MaterialIcons name="flip-camera-ios" size={28} color={C.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.sideBtn}>
          <MaterialIcons name="text-fields" size={26} color={C.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.sideBtn}>
          <MaterialIcons name="emoji-emotions" size={26} color={C.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.sideBtn}>
          <MaterialIcons name="music-note" size={26} color={C.white} />
        </TouchableOpacity>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        {/* Mode Switcher */}
        <View style={styles.modeSwitcher}>
          {(['picture', 'video'] as CameraMode[]).map((m) => (
            <TouchableOpacity key={m} onPress={() => setMode(m)} style={styles.modeBtn}>
              <Text style={[styles.modeBtnText, mode === m && styles.modeBtnTextActive]}>
                {m === 'picture' ? 'PHOTO' : 'VIDEO'}
              </Text>
              {mode === m && <View style={styles.modeUnderline} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Shutter Row */}
        <View style={styles.shutterRow}>
          {/* Gallery Picker */}
          <TouchableOpacity onPress={pickFromGallery} style={styles.galleryPreviewBtn}>
            {galleryAssets[0] ? (
              <Image source={{ uri: galleryAssets[0].uri }} style={styles.galleryPreviewThumb} />
            ) : (
              <MaterialIcons name="photo-library" size={28} color={C.white} />
            )}
          </TouchableOpacity>

          {/* Shutter */}
          <TouchableOpacity
            onPress={handleShutterPress}
            onLongPress={mode === 'video' ? startRecording : undefined}
            activeOpacity={0.85}
            style={[styles.shutter, isRecording && styles.shutterRecording]}
          >
            <View style={[styles.shutterInner, isRecording && styles.shutterInnerRecording]} />
          </TouchableOpacity>

          {/* Flip */}
          <TouchableOpacity
            onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
            style={styles.flipBtn}
          >
            <MaterialIcons name="flip-camera-ios" size={30} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* Gallery Strip */}
        {galleryAssets.length > 0 && (
          <FlatList
            horizontal
            data={galleryAssets}
            keyExtractor={(a) => a.id}
            renderItem={({ item }) => (
              <GalleryThumb asset={item} onPress={() => setCapturedMedia(item.uri)} />
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.galleryStrip}
          />
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { ...StyleSheet.absoluteFillObject },

  // Top bar
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  topRight: { flexDirection: 'row', gap: 4 },
  topBtn: { padding: 8 },

  // Side tools
  sideTools: {
    position: 'absolute',
    right: 12,
    top: H * 0.2,
    gap: 20,
    zIndex: 10,
  },
  sideBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Bottom
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
    zIndex: 10,
  },
  modeSwitcher: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 20,
  },
  modeBtn: { alignItems: 'center', paddingBottom: 4 },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.5)',
  },
  modeBtnTextActive: { color: C.white },
  modeUnderline: {
    height: 2,
    width: '100%',
    backgroundColor: C.orange,
    borderRadius: 1,
    marginTop: 3,
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginBottom: 16,
    gap: 0,
  },
  galleryPreviewBtn: {
    width: 52,
    height: 52,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 'auto',
  },
  galleryPreviewThumb: { width: '100%', height: '100%' },
  shutter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterRecording: { borderColor: '#ef4444' },
  shutterInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: C.white,
  },
  shutterInnerRecording: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#ef4444',
  },
  flipBtn: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  galleryStrip: {
    paddingHorizontal: 12,
    gap: 4,
  },
  thumbBtn: {
    width: 64,
    height: 64,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  thumb: { width: '100%', height: '100%' },
  videoBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 3,
    padding: 2,
  },

  // Preview
  previewContainer: { flex: 1, backgroundColor: '#000' },
  previewImage: { ...StyleSheet.absoluteFillObject },
  previewTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  previewTopBtn: { padding: 8 },
  previewTopRight: { flexDirection: 'row', gap: 4 },
  previewToolBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 44 : 28,
    paddingTop: 16,
    zIndex: 10,
  },
  previewSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  previewSaveBtnText: { fontSize: 14, fontWeight: '600', color: C.white },
  shareStoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.orange,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  shareStoryBtnText: { fontSize: 15, fontWeight: '700', color: C.white },

  // Permissions
  permissionContainer: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  permissionText: { fontSize: 16, color: C.text, fontWeight: '600' },
  permissionBtn: {
    backgroundColor: C.orange,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionBtnText: { fontSize: 14, fontWeight: '700', color: C.white },
});
