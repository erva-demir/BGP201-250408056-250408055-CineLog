import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MovieCard from '../components/MovieCard';
import { GENRES } from '../constants/genres';
import { theme } from '../constants/theme';
import { getMoviesByGenre, searchMovies } from '../services/api';
import { Movie } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

interface MovieSection {
  title: string;
  data: Movie[][];
}

export default function SearchScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const openDetail = (movie: Movie) => navigation.navigate('Detail', { movie });
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<number>(0);
  const [results, setResults] = useState<Movie[]>([]);
  const [sections, setSections] = useState<MovieSection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // 2 sütunlu görünüm için filmleri ikili gruplara ayır
  const chunkPairs = (list: Movie[]): Movie[][] => {
    const pairs: Movie[][] = [];
    for (let i = 0; i < Math.min(list.length, 6); i += 2) {
      pairs.push(list.slice(i, i + 2));
    }
    return pairs;
  };

  // SectionList vitrini için 2 popüler kategoriyi çeker (Bonus +1 puan)
  const loadSections = useCallback(async () => {
    try {
      setError('');
      const [actionMovies, sciFiMovies] = await Promise.all([
        getMoviesByGenre(28, 1),
        getMoviesByGenre(878, 1),
      ]);
      setSections([
        { title: 'Öne Çıkan Aksiyon Filmleri', data: chunkPairs(actionMovies) },
        { title: 'Popüler Bilim Kurgu Yapımları', data: chunkPairs(sciFiMovies) },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kategoriler yüklenemedi.';
      setError(message);
    }
  }, []);

  // Arama metni ve seçili türe göre sonuçları çeker
  const fetchResults = async (text: string, genreId: number): Promise<Movie[]> => {
    if (text) {
      const searched = await searchMovies(text, 1);
      return genreId === 0
        ? searched
        : searched.filter((movie) => movie.genre_ids?.includes(genreId));
    }
    return getMoviesByGenre(genreId, 1);
  };

  // İlk açılışta vitrini yükle
  useEffect(() => {
    const firstLoad = async () => {
      setLoading(true);
      await loadSections();
      setLoading(false);
    };
    firstLoad();
  }, [loadSections]);

  // Arama metni veya seçili tür değiştiğinde dinamik filtreleme (400ms debounce)
  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed && selectedGenre === 0) {
      setResults([]);
      setError('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');
        setResults(await fetchResults(trimmed, selectedGenre));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Arama sırasında hata oluştu.';
        setError(message);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, selectedGenre]);

  // Aşağı çekerek yenileme: vitrindeysen kategorileri, aramadaysan sonuçları yeniler
  const handleRefresh = async () => {
    setRefreshing(true);
    const trimmed = query.trim();
    try {
      setError('');
      if (!trimmed && selectedGenre === 0) await loadSections();
      else setResults(await fetchResults(trimmed, selectedGenre));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yenileme sırasında hata oluştu.');
    }
    setRefreshing(false);
  };

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={handleRefresh}
      tintColor={theme.colors.primary}
      colors={[theme.colors.primary]}
    />
  );

  const isFiltering = query.trim().length > 0 || selectedGenre !== 0;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Arama & Keşif</Text>

      {/* Arama Çubuğu */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Film adı yazın..."
          placeholderTextColor={theme.colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tür Filtreleme Butonları */}
      <View style={styles.genreWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {GENRES.map((genre) => {
            const active = selectedGenre === genre.id;
            return (
              <TouchableOpacity
                key={genre.id}
                style={[styles.genreChip, active && styles.genreChipActive]}
                onPress={() => setSelectedGenre(genre.id)}
              >
                <Text style={[styles.genreText, active && styles.genreTextActive]}>
                  {genre.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Yükleniyor ve Hata Durumları */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.infoText}>Filmler aranıyor...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.genreTextActive}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      ) : isFiltering ? (
        /* Dinamik Arama / Kategori Sonuçları (FlatList) */
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <MovieCard movie={item} onPress={openDetail} />}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
          ListEmptyComponent={
            <Text style={styles.infoText}>Aramanızla eşleşen film bulunamadı.</Text>
          }
        />
      ) : (
        /* Varsayılan Görünüm: Kategoriye Göre Gruplanmış SectionList (Bonus +1 Puan) */
        <SectionList
          sections={sections}
          keyExtractor={(pair, index) => pair.map((m) => m.id).join('-') + index}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionTitle}>{title}</Text>
          )}
          renderItem={({ item: pair }) => (
            <View style={styles.row}>
              {pair.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onPress={openDetail} />
              ))}
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, paddingHorizontal: theme.spacing.md },
  header: {
    fontSize: theme.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    height: 46,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    marginLeft: theme.spacing.sm,
  },
  genreWrapper: { marginVertical: theme.spacing.md },
  genreChip: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  genreChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  genreText: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, fontWeight: '600' },
  genreTextActive: { color: theme.colors.text },
  listContent: { paddingBottom: theme.spacing.xl },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  infoText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  errorText: { color: theme.colors.error, fontSize: theme.fontSize.md, textAlign: 'center' },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
});