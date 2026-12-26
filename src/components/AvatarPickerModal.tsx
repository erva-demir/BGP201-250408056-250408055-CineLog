import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';

interface AvatarPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectAvatar: (avatarIdOrUrl: string) => void;
}

export const AVATAR_LIST = [
  { id: 'batman', label: 'Batman', source: require('../../assets/avatars/batman.jpg') },
  { id: 'spiderman', label: 'Spider-Man', source: require('../../assets/avatars/spiderman.jpg') },
  { id: 'deadpool', label: 'Deadpool', source: require('../../assets/avatars/deadpool.jpg') },
  { id: 'captain', label: 'Captain America', source: require('../../assets/avatars/captain-america.jpg') },
  { id: 'flash', label: 'Flash', source: require('../../assets/avatars/flash.jpg') },
  { id: 'nickfury', label: 'Nick Fury', source: require('../../assets/avatars/nick-fury.jpg') },
  { id: 'gambit', label: 'Gambit', source: require('../../assets/avatars/gambit.jpg') },
  { id: 'vision', label: 'Vision', source: require('../../assets/avatars/vision.jpg') },
  { id: 'wonderwoman', label: 'Wonder Woman', source: require('../../assets/avatars/wonder-woman.jpg') },
  { id: 'scarlet', label: 'Scarlet Witch', source: require('../../assets/avatars/scarlet-witch.jpg') },
  { id: 'blackwidow', label: 'Black Widow', source: require('../../assets/avatars/blackwidow.jpg') },
  { id: 'blackwidow-2', label: 'Black Widow 2', source: require('../../assets/avatars/blackwidow-2.jpg') },
  { id: 'blackwidow-w', label: 'Widow (Beyaz)', source: require('../../assets/avatars/blackwidow-white.jpg') },
  { id: 'capmarvel', label: 'Captain Marvel', source: require('../../assets/avatars/captain-marvel.jpg') },
  { id: 'supergirl', label: 'Supergirl', source: require('../../assets/avatars/supergirl.jpg') },
  { id: 'gamora', label: 'Gamora', source: require('../../assets/avatars/gamora.jpg') },
  { id: 'mantis', label: 'Mantis', source: require('../../assets/avatars/mantis.jpg') },
  { id: 'mera', label: 'Mera', source: require('../../assets/avatars/mera.jpg') },
  { id: 'kitty', label: 'Kitty Pryde', source: require('../../assets/avatars/kitty.jpg') },
  { id: 'coolgirl', label: 'Gözlüklü', source: require('../../assets/avatars/cool-girl.jpg') },
  { id: 'writer', label: 'Senarist', source: require('../../assets/avatars/writer-boy.jpg') },
  { id: 'groovy', label: 'Groovy', source: require('../../assets/avatars/groovy-girl.jpg') },
  { id: 'cutegirl', label: 'Eğlenceli', source: require('../../assets/avatars/cute-girl.jpg') },
];

export const AVATAR_MAP: Record<string, ImageSourcePropType> = Object.fromEntries(
  AVATAR_LIST.map((item) => [item.id, item.source])
);

// --- DiceBear 2D Kişisel Avatar Seçenekleri ---
const SKIN_COLORS = [
  { label: 'Çok Açık', value: 'ffdbb4' },
  { label: 'Açık', value: 'f8d25c' },
  { label: 'Buğday', value: 'edb98a' },
  { label: 'Esmer', value: 'd08b5b' },
  { label: 'Koyu', value: 'ae5d29' },
  { label: 'Bronz', value: '614335' },
];

const HAIR_STYLES = [
  { label: 'Uzun Düz', value: 'straight01' },
  { label: 'Uzun Dalgalı', value: 'longButNotTooLong' },
  { label: 'Kıvırcık Uzun', value: 'curly' },
  { label: 'Küt', value: 'bob' },
  { label: 'Topuz', value: 'bun' },
  { label: 'Kısa Düz', value: 'shortFlat' },
  { label: 'Kısa Dalgalı', value: 'shortWaved' },
  { label: 'Kısa Kıvırcık', value: 'shortCurly' },
];

const HAIR_COLORS = [
  { label: 'Siyah', value: '2c1b18' },
  { label: 'Koyu Kahve', value: '4a312c' },
  { label: 'Kahve', value: '724133' },
  { label: 'Kumral', value: 'a55728' },
  { label: 'Sarı', value: 'd6b370' },
  { label: 'Kızıl', value: 'c93305' },
  { label: 'Gümüş', value: 'e8e1e1' },
];

const EYES_OPTIONS = [
  { label: 'Normal', value: 'default' },
  { label: 'Mutlu', value: 'happy' },
  { label: 'Göz Kırpma', value: 'wink' },
  { label: 'Kalp', value: 'hearts' },
  { label: 'Yan Bakış', value: 'side' },
  { label: 'Şaşkın', value: 'surprised' },
];

const MOUTH_OPTIONS = [
  { label: 'Gülümseme', value: 'smile' },
  { label: 'Normal', value: 'default' },
  { label: 'Göz Kırpık', value: 'twinkle' },
  { label: 'Ciddi', value: 'serious' },
  { label: 'Şaşkın', value: 'screamOpen' },
  { label: 'Üzgün', value: 'sad' },
];

const GLASSES_OPTIONS = [
  { label: 'Yok', value: 'none' },
  { label: 'Güneş', value: 'sunglasses' },
  { label: 'Yuvarlak', value: 'round' },
  { label: 'Klasik', value: 'prescription01' },
  { label: 'Wayfarer', value: 'wayfarers' },
];

const BG_COLORS = [
  { label: 'Koyu Gri', value: '27272a' },
  { label: 'Mor', value: '6d28d9' },
  { label: 'Mavi', value: '2563eb' },
  { label: 'Kırmızı', value: 'dc2626' },
  { label: 'Zümrüt', value: '059669' },
  { label: 'Pembe', value: 'db2777' },
  { label: 'Sarı', value: 'd97706' },
];

export default function AvatarPickerModal({
  visible,
  onClose,
  onSelectAvatar,
}: AvatarPickerModalProps) {
  const [tab, setTab] = useState<'3d' | 'custom'>('3d');
  const [previewLoading, setPreviewLoading] = useState(false);

  // Kişisel avatar state'leri
  const [skinColor, setSkinColor] = useState(SKIN_COLORS[2].value);
  const [hairStyle, setHairStyle] = useState(HAIR_STYLES[0].value);
  const [hairColor, setHairColor] = useState(HAIR_COLORS[1].value);
  const [eyes, setEyes] = useState(EYES_OPTIONS[0].value);
  const [mouth, setMouth] = useState(MOUTH_OPTIONS[0].value);
  const [glasses, setGlasses] = useState(GLASSES_OPTIONS[0].value);
  const [bgColor, setBgColor] = useState(BG_COLORS[1].value);

  const customAvatarUrl = useMemo(() => {
    const params = [
      `skinColor=${skinColor}`,
      `top=${hairStyle}`,
      `hairColor=${hairColor}`,
      `eyes=${eyes}`,
      `mouth=${mouth}`,
      `backgroundColor=${bgColor}`,
      `size=256`,
      ...(glasses !== 'none'
        ? [`accessories=${glasses}`, `accessoriesProbability=100`]
        : [`accessoriesProbability=0`]),
    ].join('&');
    return `https://api.dicebear.com/9.x/avataaars/png?${params}`;
  }, [skinColor, hairStyle, hairColor, eyes, mouth, glasses, bgColor]);

  const renderColorRow = (
    title: string,
    items: { label: string; value: string }[],
    selected: string,
    onSelect: (val: string) => void
  ) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {items.map((item) => {
          const isActive = selected === item.value;
          return (
            <TouchableOpacity
              key={item.value}
              onPress={() => onSelect(item.value)}
              style={[
                styles.colorSwatch,
                { backgroundColor: `#${item.value}` },
                isActive && styles.colorSwatchActive,
              ]}
            />
          );
        })}
      </ScrollView>
    </View>
  );

  const renderChipRow = (
    title: string,
    items: { label: string; value: string }[],
    selected: string,
    onSelect: (val: string) => void
  ) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {items.map((item) => {
          const isActive = selected === item.value;
          return (
            <TouchableOpacity
              key={item.value}
              onPress={() => onSelect(item.value)}
              style={[styles.chip, isActive && styles.chipActive]}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Avatar Seç</Text>
              <Text style={styles.subtitle}>
                {tab === '3d'
                  ? 'Sinema dünyasından favori karakterini belirle'
                  : 'Kendi tarzına göre kişisel avatarını oluştur'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={theme.colors.text ?? '#fff'} />
            </TouchableOpacity>
          </View>

          {/* Sekmeler */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tabBtn, tab === '3d' && styles.tabBtnActive]}
              onPress={() => setTab('3d')}
            >
              <Text style={[styles.tabText, tab === '3d' && styles.tabTextActive]}>
                Hazır 3D (23)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, tab === 'custom' && styles.tabBtnActive]}
              onPress={() => setTab('custom')}
            >
              <Text style={[styles.tabText, tab === 'custom' && styles.tabTextActive]}>
                Kendi Avatarın
              </Text>
            </TouchableOpacity>
          </View>

          {tab === '3d' ? (
            <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
              {AVATAR_LIST.map((avatar) => (
                <TouchableOpacity
                  key={avatar.id}
                  style={styles.card}
                  activeOpacity={0.8}
                  onPress={() => {
                    onSelectAvatar(avatar.id);
                    onClose();
                  }}
                >
                  <View style={styles.imageContainer}>
                    <Image source={avatar.source} style={styles.avatarImg} />
                  </View>
                  <Text style={styles.label}>{avatar.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View style={{ flex: 1 }}>
              {/* Canlı Önizleme */}
              <View style={styles.previewBox}>
                <Image
                  source={{ uri: customAvatarUrl }}
                  style={styles.previewImg}
                  onLoadStart={() => setPreviewLoading(true)}
                  onLoadEnd={() => setPreviewLoading(false)}
                />
                {previewLoading && (
                  <ActivityIndicator
                    size="small"
                    color={theme.colors.primary}
                    style={styles.previewLoader}
                  />
                )}
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
                {renderColorRow('Ten Rengi', SKIN_COLORS, skinColor, setSkinColor)}
                {renderChipRow('Saç Şekli', HAIR_STYLES, hairStyle, setHairStyle)}
                {renderColorRow('Saç Rengi', HAIR_COLORS, hairColor, setHairColor)}
                {renderChipRow('Göz İfadesi', EYES_OPTIONS, eyes, setEyes)}
                {renderChipRow('Ağız / Dudak', MOUTH_OPTIONS, mouth, setMouth)}
                {renderChipRow('Gözlük', GLASSES_OPTIONS, glasses, setGlasses)}
                {renderColorRow('Arka Plan Rengi', BG_COLORS, bgColor, setBgColor)}
              </ScrollView>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => {
                  onSelectAvatar(customAvatarUrl);
                  onClose();
                }}
              >
                <Text style={styles.saveBtnText}>Bu Avatarı Kullan</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: theme.colors.surface ?? '#18181b',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
    height: '84%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: theme.colors.text ?? '#fff',
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    color: '#a1a1aa',
    marginTop: 3,
  },
  closeBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    padding: 6,
    borderRadius: 20,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  tabText: {
    color: '#a1a1aa',
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextActive: {
    color: theme.colors.text ?? '#fff',
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  card: {
    width: '47%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  imageContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  avatarImg: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginBottom: 10,
  },
  label: {
    color: theme.colors.text ?? '#fff',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  previewBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  previewImg: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: '#27272a',
  },
  previewLoader: {
    position: 'absolute',
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: theme.colors.text ?? '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  colorSwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  colorSwatchActive: {
    borderColor: theme.colors.primary,
    transform: [{ scale: 1.12 }],
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipText: {
    color: '#d4d4d8',
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#fff',
  },
  saveBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});