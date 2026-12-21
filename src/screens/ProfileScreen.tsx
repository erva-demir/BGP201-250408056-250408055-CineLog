import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { subscribeToWatchlist, WatchlistItem } from '../services/watchlist';

interface BadgeInfo {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

function getCinephileBadge(watchedCount: number): BadgeInfo {
  if (watchedCount >= 10) {
    return {
      title: 'Sinefil Üstadı',
      subtitle: '10+ yapım izlendi — Gerçek bir sinema tutkunu!',
      icon: 'trophy',
      color: '#F5B841',
    };
  }
  if (watchedCount >= 5) {
    return {
      title: 'Film Kurdu',
      subtitle: '5+ yapım izlendi — Harika gidiyorsun!',
      icon: 'star',
      color: '#7C4DFF',
    };
  }
  if (watchedCount >= 1) {
    return {
      title: 'Yeni Başlayan',
      subtitle: 'İlk adımı attın, devamı gelsin!',
      icon: 'film',
      color: theme.colors.success,
    };
  }
  return {
    title: 'İzleyici Adayı',
    subtitle: 'İlk rozetini kazanmak için bir filmi izlendi olarak işaretle.',
    icon: 'sparkles-outline',
    color: theme.colors.textSecondary,
  };
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    const unsubscribe = subscribeToWatchlist(
      user.uid,
      (list) => {
        setItems(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user]);

  const watchedItems = items.filter((i) => i.watched);
  const totalCount = items.length;
  const watchedCount = watchedItems.length;
  const toWatchCount = totalCount - watchedCount;

  // Ortalama bir film ~120 dk (2 saat) kabul edilerek tahmini izleme süresi
  const estimatedHours = watchedCount * 2;

  const avgRating =
    watchedItems.length > 0
      ? (
          watchedItems.reduce((sum, item) => sum + (item.vote_average || 0), 0) /
          watchedItems.length
        ).toFixed(1)
      : '—';

  const badge = getCinephileBadge(watchedCount);

  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkış yapmak istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch {
            Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const initial = (user?.displayName || user?.email || 'K')[0].toUpperCase();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Kullanıcı Bilgisi */}
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{user?.displayName || 'CineLog Kullanıcısı'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Sinefil Seviye Rozeti */}
      <View style={[styles.badgeCard, { borderColor: badge.color }]}>
        <View style={[styles.badgeIconBox, { backgroundColor: badge.color + '22' }]}>
          <Ionicons name={badge.icon} size={32} color={badge.color} />
        </View>
        <View style={styles.badgeInfo}>
          <Text style={styles.badgeLabel}>Sinefil Seviyesi</Text>
          <Text style={[styles.badgeTitle, { color: badge.color }]}>{badge.title}</Text>
          <Text style={styles.badgeSubtitle}>{badge.subtitle}</Text>
        </View>
      </View>

      {/* İstatistik Kartları */}
      <Text style={styles.sectionTitle}>İzleme İstatistiklerim</Text>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle-outline" size={24} color={theme.colors.success} />
          <Text style={styles.statValue}>{watchedCount}</Text>
          <Text style={styles.statLabel}>İzlendi</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="bookmark-outline" size={24} color={theme.colors.primary} />
          <Text style={styles.statValue}>{toWatchCount}</Text>
          <Text style={styles.statLabel}>İzlenecek</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="time-outline" size={24} color="#4DA6FF" />
          <Text style={styles.statValue}>{estimatedHours} sa</Text>
          <Text style={styles.statLabel}>Tahmini Süre</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="star-outline" size={24} color="#F5B841" />
          <Text style={styles.statValue}>{avgRating}</Text>
          <Text style={styles.statLabel}>Ort. TMDB Puanı</Text>
        </View>
      </View>

      {/* Çıkış Yap Butonu */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={20} color={theme.colors.text} />
        <Text style={styles.logoutButtonText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xl * 2 },
  center: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  avatarText: { color: theme.colors.text, fontSize: 30, fontWeight: 'bold' },
  name: { color: theme.colors.text, fontSize: theme.fontSize.xl, fontWeight: 'bold' },
  email: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, marginTop: 4 },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  badgeIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  badgeInfo: { flex: 1 },
  badgeLabel: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm },
  badgeTitle: { fontSize: theme.fontSize.lg, fontWeight: 'bold', marginTop: 2 },
  badgeSubtitle: { color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  statValue: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: theme.spacing.xs,
  },
  statLabel: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, marginTop: 2 },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.error,
    padding: theme.spacing.md,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  logoutButtonText: {
    color: theme.colors.text,
    fontWeight: 'bold',
    fontSize: theme.fontSize.md,
    marginLeft: theme.spacing.xs,
  },
});