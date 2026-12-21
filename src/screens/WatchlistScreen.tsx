import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { theme } from '../constants/theme';
import { IMAGE_BASE_URL } from '../services/api';
import {
  removeFromWatchlist,
  setWatched,
  subscribeToWatchlist,
  toMovie,
  WatchlistItem,
} from '../services/watchlist';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Filter = 'all' | 'toWatch' | 'watched';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'toWatch', label: 'İzlenecek' },
  { key: 'watched', label: 'İzlendi' },
];

export default function WatchlistScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();

  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  // READ: Firestore'u canlı dinler; ekrandan çıkınca dinlemeyi bırakır (unsubscribe)
  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = subscribeToWatchlist(
      user.uid,
      (list) => {
        setItems(list);
        setError('');
        setLoading(false);
      },
      (message) => {
        setError(message);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user]);

  // UPDATE: "İzlendi" durumunu tersine çevirir
  const handleToggleWatched = async (item: WatchlistItem) => {
    if (!user) return;
    try {
      await setWatched(user.uid, item.movieId, !item.watched);
    } catch {
      Alert.alert('Hata', 'Durum güncellenemedi. Lütfen tekrar deneyin.');
    }
  };

  // DELETE: Onay alıp filmi listeden çıkarır
  const handleRemove = (item: WatchlistItem) => {
    if (!user) return;
    Alert.alert('Listeden çıkar', `"${item.title}" izleme listenden silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeFromWatchlist(user.uid, item.movieId);
          } catch {
            Alert.alert('Hata', 'Film silinemedi. Lütfen tekrar deneyin.');
          }
        },
      },
    ]);
  };

  // Özet sayısı ve seçili filtreye (Tümü / İzlenecek / İzlendi) göre görünen liste
  const watchedCount = items.filter((i) => i.watched).length;
  const visibleItems = items.filter((i) =>
    filter === 'all' ? true : filter === 'watched' ? i.watched : !i.watched,
  );

  const renderItem = ({ item }: { item: WatchlistItem }) => {
    const posterUrl = item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : null;
    const year = item.release_date ? item.release_date.slice(0, 4) : '—';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Detail', { movie: toMovie(item) })}
      >
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} />
        ) : (
          <View style={[styles.poster, styles.posterEmpty]}>
            <Ionicons name="film-outline" size={24} color={theme.colors.textSecondary} />
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.meta}>{year}  ·  ★ {item.vote_average.toFixed(1)}</Text>
          {item.watched ? (
            <View style={styles.watchedBadge}>
              <Ionicons name="checkmark-circle" size={14} color={theme.colors.success} />
              <Text style={styles.watchedBadgeText}>İzlendi</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => handleToggleWatched(item)} style={styles.iconButton}>
            <Ionicons
              name={item.watched ? 'eye' : 'eye-outline'}
              size={24}
              color={item.watched ? theme.colors.success : theme.colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleRemove(item)} style={styles.iconButton}>
            <Ionicons name="trash-outline" size={22} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.infoText}>İzleme listen yükleniyor...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>İzleme listeni görmek için giriş yapmalısın.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.summary}>
        {items.length} yapım  ·  {watchedCount} izlendi
      </Text>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bookmark-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={styles.infoText}>
              {items.length === 0
                ? 'Henüz listenize film eklemediniz.\nBir filmin detayından "Listeme Ekle"ye dokunun.'
                : 'Bu filtrede gösterilecek film yok.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.md },
  center: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  summary: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm },
  filterRow: { flexDirection: 'row', marginVertical: theme.spacing.md },
  chip: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  chipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  chipText: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, fontWeight: '600' },
  chipTextActive: { color: theme.colors.text },
  listContent: { paddingBottom: theme.spacing.xl, flexGrow: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  poster: { width: 60, height: 90, borderRadius: 6, backgroundColor: theme.colors.border },
  posterEmpty: { justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, marginLeft: theme.spacing.md },
  title: { color: theme.colors.text, fontSize: theme.fontSize.md, fontWeight: 'bold' },
  meta: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, marginTop: theme.spacing.xs },
  watchedBadge: { flexDirection: 'row', alignItems: 'center', marginTop: theme.spacing.xs },
  watchedBadgeText: {
    color: theme.colors.success,
    fontSize: theme.fontSize.sm,
    marginLeft: theme.spacing.xs,
  },
  actions: { alignItems: 'center' },
  iconButton: { padding: theme.spacing.sm },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: theme.spacing.xl },
  infoText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  errorText: { color: theme.colors.error, fontSize: theme.fontSize.sm, marginBottom: theme.spacing.sm },
});