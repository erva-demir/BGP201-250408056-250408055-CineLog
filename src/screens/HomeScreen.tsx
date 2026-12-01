import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { theme } from '../constants/theme';
import { getTrendingMovies, IMAGE_BASE_URL } from '../services/api';
import { Movie } from '../types';

export default function HomeScreen() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadMovies = useCallback(async (pageNum: number = 1, isAppend: boolean = false) => {
    try {
      setError('');
      const data = await getTrendingMovies(pageNum);

      if (isAppend) {
        setMovies((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const uniqueNew = data.results.filter((m) => !existingIds.has(m.id));
          return [...prev, ...uniqueNew];
        });
      } else {
        setMovies(data.results);
      }

      setPage(data.page);
      setTotalPages(data.total_pages);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.';
      setError(message);
    }
  }, []);

  useEffect(() => {
    const firstLoad = async () => {
      setLoading(true);
      await loadMovies(1, false);
      setLoading(false);
    };
    firstLoad();
  }, [loadMovies]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMovies(1, false);
    setRefreshing(false);
  };

  const handleRetry = async () => {
    setLoading(true);
    await loadMovies(1, false);
    setLoading(false);
  };

  const handleLoadMore = async () => {
    if (loadingMore || loading || refreshing || page >= totalPages) return;
    setLoadingMore(true);
    await loadMovies(page + 1, true);
    setLoadingMore(false);
  };

  const renderMovie = ({ item }: { item: Movie }) => {
    const posterUrl = item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : null;
    const year = item.release_date ? item.release_date.slice(0, 4) : '—';

    return (
      <View style={styles.card}>
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Text style={styles.placeholderText}>Afiş yok</Text>
          </View>
        )}
        <Text style={styles.movieTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{year}</Text>
          <Text style={styles.rating}>★ {item.vote_average.toFixed(1)}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.infoText}>Trend filmler yükleniyor...</Text>
      </View>
    );
  }

  if (error && movies.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Bir sorun oluştu</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry} activeOpacity={0.8}>
          <Text style={styles.retryText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={movies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderMovie}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View>
            <Text style={styles.header}>Keşfet</Text>
            <Text style={styles.subHeader}>Bu haftanın trend filmleri</Text>
            {error ? <Text style={styles.inlineError}>{error}</Text> : null}
          </View>
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <Text style={styles.infoText}>Şu anda gösterilecek film bulunamadı.</Text>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  listContent: {
    padding: theme.spacing.md,
  },
  header: {
    fontSize: theme.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
  },
  subHeader: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
  },
  poster: {
    width: '100%',
    aspectRatio: 2 / 3,
  },
  posterPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.border,
  },
  placeholderText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  movieTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: 'bold',
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: theme.spacing.xs,
  },
  metaText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  rating: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.sm,
    fontWeight: 'bold',
  },
  infoText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  errorTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.xl,
    fontWeight: 'bold',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fontSize.md,
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  inlineError: {
    color: theme.colors.error,
    fontSize: theme.fontSize.sm,
    marginBottom: theme.spacing.md,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg * 2,
    borderRadius: 8,
    marginTop: theme.spacing.lg,
  },
  retryText: {
    color: theme.colors.text,
    fontWeight: 'bold',
    fontSize: theme.fontSize.md,
  },
  footerLoader: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
});