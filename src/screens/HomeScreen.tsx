import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import MovieCard from '../components/MovieCard';
import { theme } from '../constants/theme';
import { getTrendingMovies, IMAGE_BASE_URL } from '../services/api';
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

  // "Ne İzlesem?" Çarkı & Animasyon state'leri
  const [pickerVisible, setPickerVisible] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rollingTitle, setRollingTitle] = useState('');
  const [pickedMovie, setPickedMovie] = useState<Movie | null>(null);

  const spinValue = useRef(new Animated.Value(0)).current;
  const popValue = useRef(new Animated.Value(0.85)).current;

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

  // Rastgele film seçme animasyonunu başlat
  const startSpin = () => {
    if (movies.length === 0) return;
    setPickerVisible(true);
    setIsSpinning(true);
    setPickedMovie(null);
    spinValue.setValue(0);
    popValue.setValue(0.85);

    // Çekiliş gibi hızlı değişen film isimleri
    const rollInterval = setInterval(() => {
      const randomTemp = movies[Math.floor(Math.random() * movies.length)];
      setRollingTitle(randomTemp.title);
    }, 90);

    // Çark dönüş animasyonu (~1.4 sn)
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 1400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      clearInterval(rollInterval);
      const chosen = movies[Math.floor(Math.random() * movies.length)];
      setPickedMovie(chosen);
      setIsSpinning(false);

      // Seçilen filmin hafifçe zıplayarak belirmesi
      Animated.spring(popValue, {
        toValue: 1,
        friction: 5,
        tension: 80,
        useNativeDriver: true,
      }).start();
    });
  };

  const spinInterpolate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1080deg'], // 3 tam tur
  });

  const handleGoToPickedMovie = () => {
    if (!pickedMovie) return;
    setPickerVisible(false);
    navigation.navigate('Detail', { movie: pickedMovie });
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

  const pickedPosterUrl = pickedMovie?.poster_path
    ? `${IMAGE_BASE_URL}${pickedMovie.poster_path}`
    : null;
  const pickedYear = pickedMovie?.release_date ? pickedMovie.release_date.slice(0, 4) : '—';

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

      {/* Sağ Alt Köşe Yüzen "Ne İzlesem?" Butonu */}
      {movies.length > 0 ? (
        <TouchableOpacity style={styles.fab} onPress={startSpin} activeOpacity={0.85}>
          <Ionicons name="film" size={20} color={theme.colors.text} />
          <Text style={styles.fabText}>Ne İzlesem?</Text>
        </TouchableOpacity>
      ) : null}

      {/* Çark & Klaket Modal'ı */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
  if (!isSpinning) setPickerVisible(false);
}}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setPickerVisible(false)}
              disabled={isSpinning}
            >
              <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            {isSpinning ? (
              <View style={styles.spinningContainer}>
                <Animated.View
                  style={[
                    styles.wheelOuter,
                    { transform: [{ rotate: spinInterpolate }] },
                  ]}
                >
                  <View style={styles.wheelInner}>
                    <Text style={styles.clapperEmoji}>🎬</Text>
                  </View>
                </Animated.View>
                <Text style={styles.spinningLabel}>Klaket vuruluyor...</Text>
                <Text style={styles.rollingTitle} numberOfLines={1}>
                  {rollingTitle || 'Film seçiliyor...'}
                </Text>
              </View>
            ) : pickedMovie ? (
              <Animated.View
                style={[styles.resultContainer, { transform: [{ scale: popValue }] }]}
              >
                <Text style={styles.resultBadge}>🎬 Bugünkü Seçimin!</Text>
                {pickedPosterUrl ? (
                  <Image source={{ uri: pickedPosterUrl }} style={styles.resultPoster} />
                ) : (
                  <View style={[styles.resultPoster, styles.posterEmpty]}>
                    <Ionicons name="film-outline" size={36} color={theme.colors.textSecondary} />
                  </View>
                )}
                <Text style={styles.resultTitle} numberOfLines={2}>
                  {pickedMovie.title}
                </Text>
                <Text style={styles.resultMeta}>
                  {pickedYear}  ·  ★ {pickedMovie.vote_average.toFixed(1)}
                </Text>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={startSpin}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="refresh" size={18} color={theme.colors.text} />
                    <Text style={styles.secondaryBtnText}>Tekrar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={handleGoToPickedMovie}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.primaryBtnText}>Hemen İncele</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            ) : null}
          </View>
        </View>
      </Modal>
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
    shadowColor: '#000',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: 4,
  },
  spinningContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  wheelOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  wheelInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clapperEmoji: {
    fontSize: 36,
  },
  spinningLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginBottom: 6,
  },
  rollingTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resultContainer: {
    alignItems: 'center',
    width: '100%',
  },
  resultBadge: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.md,
    fontWeight: 'bold',
    marginBottom: theme.spacing.md,
  },
  resultPoster: {
    width: 150,
    height: 225,
    borderRadius: 12,
    backgroundColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  posterEmpty: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resultMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: 6,
    marginBottom: theme.spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: theme.spacing.sm,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingVertical: 12,
  },
  secondaryBtnText: {
    color: theme.colors.text,
    fontWeight: '600',
    marginLeft: 6,
  },
  primaryBtn: {
    flex: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
  },
  primaryBtnText: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
});