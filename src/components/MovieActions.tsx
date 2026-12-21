import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { getMovieTrailerKey } from '../services/api';
import { Movie } from '../types';

interface MovieActionsProps {
  movie: Movie;
}

// Detay ekranındaki "Fragman İzle" ve "Paylaş" butonları
export default function MovieActions({ movie }: MovieActionsProps) {
  const [trailerLoading, setTrailerLoading] = useState(false);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '';

  const handleWatchTrailer = async () => {
    setTrailerLoading(true);
    try {
      const key = await getMovieTrailerKey(movie.id);
      // Fragman bulunamazsa YouTube araması açılır
      const url = key
        ? `https://www.youtube.com/watch?v=${key}`
        : `https://www.youtube.com/results?search_query=${encodeURIComponent(
            `${movie.title} ${year} fragman`,
          )}`;
      await Linking.openURL(url);
    } catch {
      Alert.alert('Hata', 'Fragman açılamadı. İnternet bağlantını kontrol et.');
    } finally {
      setTrailerLoading(false);
    }
  };

  // Telefonun paylaşım menüsünü açar (WhatsApp vb.)
  const handleShare = async () => {
    try {
      await Share.share({
        message: `🎬 "${movie.title}" (${year})\n⭐ TMDB: ${movie.vote_average.toFixed(1)}/10\n\nCineLog'da keşfettim, kesinlikle göz atmalısın!`,
      });
    } catch {
      Alert.alert('Hata', 'Paylaşım başlatılamadı.');
    }
  };

  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={styles.button}
        onPress={handleWatchTrailer}
        disabled={trailerLoading}
        activeOpacity={0.8}
      >
        {trailerLoading ? (
          <ActivityIndicator size="small" color={theme.colors.text} />
        ) : (
          <>
            <Ionicons name="logo-youtube" size={18} color={theme.colors.youtube} />
            <Text style={styles.text}>Fragman İzle</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleShare} activeOpacity={0.8}>
        <Ionicons name="share-social-outline" size={18} color={theme.colors.text} />
        <Text style={styles.text}>Paylaş</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  text: {
    color: theme.colors.text,
    fontWeight: '600',
    fontSize: theme.fontSize.sm,
    marginLeft: theme.spacing.xs,
  },
});
