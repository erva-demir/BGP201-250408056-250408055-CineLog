import React from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { GENRE_NAMES, getGenreNames } from '../constants/genres';
import { IMAGE_BASE_URL } from '../services/api';
import { Movie } from '../types';

interface ForYouRowProps {
  genreId: number;
  movies: Movie[];
  onPress: (movie: Movie) => void;
}

// Keşfet'in üstündeki yana kaydırılan "Senin İçin" şeridi
export default function ForYouRow({ genreId, movies, onPress }: ForYouRowProps) {
  if (movies.length === 0) return null;
  const genreName = GENRE_NAMES[genreId] ?? 'Bu tür';

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleRow}>
        <Ionicons name="sparkles" size={18} color={theme.colors.gold} />
        <Text style={styles.title}>Senin İçin</Text>
      </View>
      <Text style={styles.subtitle}>{genreName} sevdiğin için</Text>

      <FlatList
        data={movies}
        horizontal
        keyExtractor={(item) => item.id.toString()}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.8}>
            {item.poster_path ? (
              <Image source={{ uri: `${IMAGE_BASE_URL}${item.poster_path}` }} style={styles.poster} />
            ) : (
              <View style={[styles.poster, styles.posterEmpty]}>
                <Ionicons name="film-outline" size={24} color={theme.colors.textSecondary} />
              </View>
            )}
            <Text style={styles.movieTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.genre} numberOfLines={1}>
              {getGenreNames(item.genre_ids, 1)[0] ?? ''}
            </Text>
            <Text style={styles.rating}>★ {item.vote_average.toFixed(1)}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const CARD_WIDTH = 110;

const styles = StyleSheet.create({
  wrapper: { marginBottom: theme.spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    marginLeft: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  card: { width: CARD_WIDTH, marginRight: theme.spacing.md },
  poster: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.5,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
  },
  posterEmpty: { justifyContent: 'center', alignItems: 'center' },
  movieTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    marginTop: theme.spacing.xs,
  },
  genre: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, marginTop: 2 },
  rating: { color: theme.colors.gold, fontSize: theme.fontSize.sm, marginTop: 2 },
});
