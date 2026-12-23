import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getGenreNames } from '../constants/genres';
import { theme } from '../constants/theme';
import { IMAGE_BASE_URL } from '../services/api';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onPress?: (movie: Movie) => void;
}

export default function MovieCard({ movie, onPress }: MovieCardProps) {
  const posterUrl = movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
  const genres = getGenreNames(movie.genre_ids).join(' · ');

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(movie)}
      activeOpacity={0.8}
    >
      {posterUrl ? (
        <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Text style={styles.placeholderText}>Afiş yok</Text>
        </View>
      )}
      <Text style={styles.movieTitle} numberOfLines={2}>
        {movie.title}
      </Text>
      {genres ? (
        <Text style={styles.genreText} numberOfLines={1}>
          {genres}
        </Text>
      ) : null}
      <View style={styles.metaRow}>
        <Text style={styles.metaText}>{year}</Text>
        <Text style={styles.rating}>★ {movie.vote_average.toFixed(1)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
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
  genreText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: 2,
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
});