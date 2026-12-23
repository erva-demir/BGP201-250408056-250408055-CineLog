import React from 'react';
import {
  Image,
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
  onSelectAvatar: (avatarId: string) => void;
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

export const AVATAR_MAP: Record<string, any> = Object.fromEntries(
  AVATAR_LIST.map((item) => [item.id, item.source])
);

export default function AvatarPickerModal({
  visible,
  onClose,
  onSelectAvatar,
}: AvatarPickerModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>3D Karakter Avatarı Seç</Text>
              <Text style={styles.subtitle}>Sinema dünyasından favori avatarını belirle</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={theme.colors.text ?? '#fff'} />
            </TouchableOpacity>
          </View>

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
    paddingTop: 24,
    paddingBottom: 34,
    maxHeight: '78%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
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
    marginTop: 4,
  },
  closeBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    padding: 6,
    borderRadius: 20,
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
});