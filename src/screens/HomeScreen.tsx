import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import ForYouRow from '../components/ForYouRow';
import MovieCard from '../components/MovieCard';
import MoviePickerModal from '../components/MoviePickerModal';
import { theme } from '../constants/theme';
import { getTrendingMovies } from '../services/api';
import { sortByFavoriteGenres } from '../services/recommendations';
import { usePreferences } from '../hooks/usePreferences';
import { Movie } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [pickerVisible, setPickerVisible] = useState(false);

  // Kişisel öneriler (sevilen türler + "Senin İçin" şeridi)
  const { favoriteGenres, favoriteGenresRef, recommendations, loadPreferences } = usePreferences();

  // TMDB'den trend filmleri çeker; isAppend true ise yeni sayfayı listenin sonuna ekler
  const loadMovies = useCallback(async (pageNum: number = 1, isAppend: boolean = false) => {
    try {
      setError('');
      const data = await getTrendingMovies(pageNum);
      // Her yeni sayfada sevilen türdeki filmler öne alınır
      const sorted = sortByFavoriteGenres(data.results, favoriteGenresRef.current);

      if (isAppend) {
        setMovies((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const uniqueNew = sorted.filter((m) => !existingIds.has(m.id));
          return [...prev, ...uniqueNew];
        });
      } else {
        setMovies(sorted);
      }

      setPage(data.page);
      setTotalPages(data.total_pages);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.';
      setError(message);
    }
  }, [favoriteGenresRef]);

  // Ekran ilk açıldığında 1. sayfayı yükle (yükleniyor göstergesiyle)
  useEffect(() => {
    const firstLoad = async () => {
      setLoading(true);
      await loadPreferences(); // Önce tercihler, sonra onlara göre sıralanmış trendler
      await loadMovies(1, false);
      setLoading(false);
    };
    firstLoad();
  }, [loadMovies, loadPreferences]);

  // Aşağı çekerek yenileme (RefreshControl)
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPreferences();
    await loadMovies(1, false);
    setRefreshing(false);
  };

  // Hata ekranındaki "Tekrar Dene" butonu
  const handleRetry = async () => {
    setLoading(true);
    await loadMovies(1, false);
    setLoading(false);
  };

  // Liste sonuna gelince sonraki sayfayı yükle (sonsuz kaydırma)
  const handleLoadMore = async () => {
    if (loadingMore || loading || refreshing || page >= totalPages) return;
    setLoadingMore(true);
    await loadMovies(page + 1, true);
    setLoadingMore(false);
  };

  // Karta dokununca detay ekranına film bilgisiyle git
  const renderMovie = ({ item }: { item: Movie }) => (
    <MovieCard movie={item} onPress={(movie) => navigation.navigate('Detail', { movie })} />
  );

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
            {favoriteGenres.length > 0 ? (
              <ForYouRow
                genreId={favoriteGenres[0]}
                movies={recommendations}
                onPress={(movie) => navigation.navigate('Detail', { movie })}
              />
            ) : null}
            <Text style={styles.subHeader}>
              {favoriteGenres.length > 0
                ? 'Bu haftanın trendleri · sevdiğin türler önde'
                : 'Bu haftanın trend filmleri'}
            </Text>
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

      {/* Sağ Alt Köşe Yüzen "Ne İzlesem?" Butonu */}
      {movies.length > 0 ? (
        <TouchableOpacity style={styles.fab} onPress={() => setPickerVisible(true)} activeOpacity={0.85}>
          <Ionicons name="film" size={20} color={theme.colors.text} />
          <Text style={styles.fabText}>Ne İzlesem?</Text>
        </TouchableOpacity>
      ) : null}

      {/* "Ne İzlesem?" çarkı */}
      <MoviePickerModal
        visible={pickerVisible}
        movies={movies}
        onClose={() => setPickerVisible(false)}
        onSelect={(movie) => {
          setPickerVisible(false);
          navigation.navigate('Detail', { movie });
        }}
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
    paddingBottom: 90,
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
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 28,
    elevation: 6,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },
  fabText: {
    color: theme.colors.text,
    fontWeight: 'bold',
    fontSize: theme.fontSize.sm,
    marginLeft: 8,
  },
});
