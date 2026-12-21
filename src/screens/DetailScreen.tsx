import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import ReviewForm, { ReviewInput } from '../components/ReviewForm';
import { theme } from '../constants/theme';
import { IMAGE_BASE_URL } from '../services/api';
import {
  addToWatchlist,
  getReview,
  isInWatchlist,
  removeFromWatchlist,
  saveReview,
} from '../services/watchlist';
import { useAuth } from '../context/AuthContext';
import { Review } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export default function DetailScreen({ route }: Props) {
  const { movie } = route.params;
  const { user } = useAuth();

  const [savedReview, setSavedReview] = useState<Review | null>(null);
  const [inList, setInList] = useState(false);
  const [listBusy, setListBusy] = useState(false);
  const [trailerLoading, setTrailerLoading] = useState(false);

  const posterUrl = movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';

  // READ
  useEffect(() => {
    if (!user) return;
    const loadUserData = async () => {
      try {
        const [listed, review] = await Promise.all([
          isInWatchlist(user.uid, movie.id),
          getReview(user.uid, movie.id),
        ]);
        setInList(listed);
        setSavedReview(review);
      } catch {
        setInList(false);
      }
    };
    loadUserData();
  }, [user, movie.id]);

  // CREATE / DELETE
  const handleToggleList = async () => {
    if (!user) {
      Alert.alert('Giriş gerekli', 'Listeye eklemek için giriş yapmalısın.');
      return;
    }
    setListBusy(true);
    try {
      if (inList) {
        await removeFromWatchlist(user.uid, movie.id);
        setInList(false);
      } else {
        await addToWatchlist(user.uid, movie);
        setInList(true);
      }
    } catch {
      Alert.alert('Hata', 'İzleme listesi güncellenemedi. Lütfen tekrar deneyin.');
    } finally {
      setListBusy(false);
    }
  };

  // YouTube Fragman Aç
  const handleWatchTrailer = async () => {
    setTrailerLoading(true);
    try {
      const apiKey = process.env.EXPO_PUBLIC_TMDB_API_KEY;
      let youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${movie.title} ${year} fragman`,
      )}`;

      if (apiKey) {
        const res = await fetch(
          `https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=${apiKey}&language=tr-TR`,
        );
        const data = await res.json();
        const videos = data?.results || [];
        const trailer =
          videos.find((v: any) => v.site === 'YouTube' && v.type === 'Trailer') ||
          videos.find((v: any) => v.site === 'YouTube');

        if (trailer?.key) {
          youtubeUrl = `https://www.youtube.com/watch?v=${trailer.key}`;
        }
      }

      await Linking.openURL(youtubeUrl);
    } catch {
      Alert.alert('Hata', 'Fragman açılamadı. İnternet bağlantını kontrol et.');
    } finally {
      setTrailerLoading(false);
    }
  };

  // Film Paylaş (WhatsApp vb.)
  const handleShare = async () => {
    try {
      await Share.share({
        message: `🎬 "${movie.title}" (${year})\n⭐ TMDB: ${movie.vote_average.toFixed(
          1,
        )}/10\n\nCineLog'da keşfettim, kesinlikle göz atmalısın!`,
      });
    } catch {
      Alert.alert('Hata', 'Paylaşım başlatılamadı.');
    }
  };

  // Notu kaydet
  const handleSubmitReview = async (input: ReviewInput): Promise<boolean> => {
    if (!user) {
      Alert.alert('Giriş gerekli', 'Not kaydetmek için giriş yapmalısın.');
      return false;
    }
    const review: Review = {
      movieId: movie.id,
      userId: user.uid,
      rating: input.rating,
      comment: input.comment,
      watched: input.watched,
      createdAt: new Date().toISOString(),
    };
    try {
      await saveReview(review);
      setSavedReview(review);
      Alert.alert('Kaydedildi', `"${movie.title}" için notun kaydedildi.`);
      return true;
    } catch {
      Alert.alert('Hata', 'Not kaydedilemedi. İnternet bağlantını kontrol et.');
      return false;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Ionicons name="film-outline" size={48} color={theme.colors.textSecondary} />
          </View>
        )}

        <Text style={styles.title}>{movie.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{year}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={14} color={theme.colors.primary} />
            <Text style={styles.ratingBadgeText}>{movie.vote_average.toFixed(1)} / 10</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.listButton, inList && styles.listButtonActive]}
          onPress={handleToggleList}
          disabled={listBusy}
          activeOpacity={0.8}
        >
          {listBusy ? (
            <ActivityIndicator size="small" color={theme.colors.text} />
          ) : (
            <>
              <Ionicons
                name={inList ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={theme.colors.text}
              />
              <Text style={styles.listButtonText}>{inList ? 'Listemde' : 'Listeme Ekle'}</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Fragman İzle & Paylaş Butonları */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.trailerButton}
            onPress={handleWatchTrailer}
            disabled={trailerLoading}
            activeOpacity={0.8}
          >
            {trailerLoading ? (
              <ActivityIndicator size="small" color={theme.colors.text} />
            ) : (
              <>
                <Ionicons name="logo-youtube" size={18} color="#FF0000" />
                <Text style={styles.actionButtonText}>Fragman İzle</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            activeOpacity={0.8}
          >
            <Ionicons name="share-social-outline" size={18} color={theme.colors.text} />
            <Text style={styles.actionButtonText}>Paylaş</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Özet</Text>
        <Text style={styles.overview}>
          {movie.overview ? movie.overview : 'Bu yapım için Türkçe özet bulunmuyor.'}
        </Text>

        <ReviewForm initialReview={savedReview} onSubmit={handleSubmitReview} />

        {savedReview ? (
          <View style={styles.savedCard}>
            <Text style={styles.savedTitle}>Kayıtlı Notun</Text>
            <Text style={styles.savedStars}>
              {'★'.repeat(savedReview.rating)}
              {'☆'.repeat(5 - savedReview.rating)}
              {savedReview.watched ? '  ·  İzlendi' : ''}
            </Text>
            <Text style={styles.savedComment}>{savedReview.comment}</Text>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xl },
  poster: {
    width: '70%',
    aspectRatio: 2 / 3,
    alignSelf: 'center',
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
  },
  posterPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.xl,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  metaText: { color: theme.colors.textSecondary, fontSize: theme.fontSize.md },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    marginLeft: theme.spacing.md,
  },
  ratingBadgeText: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: 'bold',
    marginLeft: theme.spacing.xs,
  },
  listButton: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 160,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 20,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  listButtonActive: { backgroundColor: theme.colors.primary },
  listButtonText: { color: theme.colors.text, fontWeight: 'bold', marginLeft: theme.spacing.sm },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  actionButtonText: {
    color: theme.colors.text,
    fontWeight: '600',
    fontSize: theme.fontSize.sm,
    marginLeft: 6,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  overview: { color: theme.colors.textSecondary, fontSize: theme.fontSize.md, lineHeight: 22 },
  savedCard: {
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.success,
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  savedTitle: { color: theme.colors.text, fontSize: theme.fontSize.md, fontWeight: 'bold' },
  savedStars: { color: theme.colors.primary, fontSize: theme.fontSize.md, marginTop: theme.spacing.xs },
  savedComment: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    marginTop: theme.spacing.xs,
  },
});