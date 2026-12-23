import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { getProfilePhoto, removeProfilePhoto, saveProfilePhoto } from '../services/profilePhoto';
import AvatarPickerModal, { AVATAR_MAP } from './AvatarPickerModal';

interface ProfilePhotoPickerProps {
  uid: string;
  initial: string; // Fotoğraf yoksa gösterilecek baş harf
}

type Source = 'camera' | 'gallery';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true, // Kare kırpma ekranı açılır
  aspect: [1, 1],
  quality: 0.3, // Firestore'a sığması için sıkıştır
  base64: true,
};

export default function ProfilePhotoPicker({ uid, initial }: ProfilePhotoPickerProps) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);

  // Kayıtlı fotoğrafı Firestore'dan yükle
  useEffect(() => {
    getProfilePhoto(uid)
      .then(setPhoto)
      .catch(() => setPhoto(null));
  }, [uid]);

  // İzin reddedilirse kullanıcıya açıklama göster; kalıcı redde Ayarlar'a yönlendir
  const showPermissionDenied = (source: Source, canAskAgain: boolean) => {
    const name = source === 'camera' ? 'Kamera' : 'Galeri';
    if (canAskAgain) {
      Alert.alert('İzin gerekli', `${name} izni vermeden profil fotoğrafı seçemezsin.`);
      return;
    }
    Alert.alert('İzin kapalı', `${name} izni kapatılmış. Ayarlardan izin verebilirsin.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Ayarları Aç', onPress: () => Linking.openSettings() },
    ]);
  };

  const pickPhoto = async (source: Source) => {
    // 1) İzin iste
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showPermissionDenied(source, permission.canAskAgain);
      return;
    }

    // 2) Kamerayı veya galeriyi aç
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);

    if (result.canceled) return;

    const asset = result.assets[0];
    if (!asset.base64) {
      Alert.alert('Hata', 'Fotoğraf okunamadı. Lütfen tekrar deneyin.');
      return;
    }

    // 3) Firestore'a kaydet
    const dataUri = `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
    setBusy(true);
    try {
      await saveProfilePhoto(uid, dataUri);
      setPhoto(dataUri);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fotoğraf kaydedilemedi.';
      Alert.alert('Hata', message);
    } finally {
      setBusy(false);
    }
  };

  const handleSelectAvatar = async (avatarIdOrUrl: string) => {
    const avatarValue = avatarIdOrUrl.startsWith('http')
      ? avatarIdOrUrl
      : `avatar:${avatarIdOrUrl}`;
    setBusy(true);
    try {
      await saveProfilePhoto(uid, avatarValue);
      setPhoto(avatarValue);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Avatar kaydedilemedi.';
      Alert.alert('Hata', message);
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setBusy(true);
    try {
      await removeProfilePhoto(uid);
      setPhoto(null);
    } catch {
      Alert.alert('Hata', 'Fotoğraf kaldırılamadı.');
    } finally {
      setBusy(false);
    }
  };

  const openMenu = () => {
    Alert.alert('Profil Fotoğrafı', 'Fotoğrafı nereden seçmek istersin?', [
      { text: '3D Avatar Seç', onPress: () => setAvatarModalVisible(true) },
      { text: 'Kamera', onPress: () => pickPhoto('camera') },
      { text: 'Galeri', onPress: () => pickPhoto('gallery') },
      ...(photo ? [{ text: 'Fotoğrafı Kaldır', onPress: handleRemove }] : []),
      { text: 'Vazgeç', style: 'cancel' as const },
    ]);
  };

  // Firestore'daki değer "avatar:..." ise yerel görseli, değilse base64 uri'yi göster
  const avatarSource =
    photo && photo.startsWith('avatar:')
      ? AVATAR_MAP[photo.replace('avatar:', '')]
      : photo
      ? { uri: photo }
      : null;

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity onPress={openMenu} disabled={busy} activeOpacity={0.8}>
        {avatarSource ? (
          <Image source={avatarSource} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarEmpty]}>
            <Text style={styles.initial}>{initial}</Text>
          </View>
        )}
        <View style={styles.cameraBadge}>
          {busy ? (
            <ActivityIndicator size="small" color={theme.colors.text} />
          ) : (
            <Ionicons name="camera" size={16} color={theme.colors.text} />
          )}
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={openMenu} disabled={busy}>
        <Text style={styles.changeText}>Fotoğraf Değiştir</Text>
      </TouchableOpacity>

      <AvatarPickerModal
        visible={avatarModalVisible}
        onClose={() => setAvatarModalVisible(false)}
        onSelectAvatar={handleSelectAvatar}
      />
    </View>
  );
}

const AVATAR_SIZE = 88;

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', marginBottom: theme.spacing.sm },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  avatarEmpty: {
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initial: { color: theme.colors.text, fontSize: 34, fontWeight: 'bold' },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.sm,
    fontWeight: 'bold',
    marginTop: theme.spacing.sm,
  },
});