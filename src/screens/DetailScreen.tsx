import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { IMAGE_BASE_URL } from '../services/api';
import { Review } from '../types';
import { MAX_COMMENT_LENGTH, validateComment, validateRating } from '../utils/validation';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

const STARS = [1, 2, 3, 4, 5];
const RATING_LABELS = ['', 'Çok kötü', 'Kötü', 'Orta', 'İyi', 'Mükemmel'];

export default function DetailScreen({ route }: Props) {
  const { movie } = route.params;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [watched, setWatched] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [commentError, setCommentError] = useState('');
  const [savedReview, setSavedReview] = useState<Review | null>(null);

  const posterUrl = movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';

  const handleSelectRating = (value: number) => {
    setRating(value);
    if (ratingError) setRatingError('');
  };

  const handleSave = () => {
    const ratingCheck = validateRating(rating);
    const commentCheck = validateComment(comment);

    setRatingError(ratingCheck.error);
    setCommentError(commentCheck.error);

    if (!ratingCheck.isValid || !commentCheck.isValid) return;

    // H12'de bu nesne Firestore'a kaydedilecek; userId AuthContext'ten gelecek
    const review: Review = {
      movieId: movie.id,
      userId: 'local-user',
      rating,
      comment: comment.trim(),
      watched,
      createdAt: new Date().toISOString(),
    };

    setSavedReview(review);
    Alert.alert('Kaydedildi', `"${movie.title}" için notun kaydedildi.`);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Afiş */}
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Ionicons name="film-outline" size={48} color={theme.colors.textSecondary} />
          </View>
        )}

        {/* Bilgiler */}
        <Text style={styles.title}>{movie.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{year}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={14} color={theme.colors.primary} />
            <Text style={styles.ratingBadgeText}>{movie.vote_average.toFixed(1)} / 10</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Özet</Text>
        <Text style={styles.overview}>
          {movie.overview ? movie.overview : 'Bu yapım için Türkçe özet bulunmuyor.'}
        </Text>

        {/* Kişisel değerlendirme formu */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Senin Değerlendirmen</Text>

          <Text style={styles.label}>Puanın</Text>
          <View style={styles.starsRow}>
            {STARS.map((value) => (
              <TouchableOpacity
                key={value}
                onPress={() => handleSelectRating(value)}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              >
                <Ionicons
                  name={value <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color={value <= rating ? theme.colors.primary : theme.colors.textSecondary}
                  style={styles.star}
                />
              </TouchableOpacity>
            ))}
            {rating > 0 ? <Text style={styles.ratingLabel}>{RATING_LABELS[rating]}</Text> : null}
          </View>
          {ratingError ? <Text style={styles.errorText}>{ratingError}</Text> : null}

          <Text style={styles.label}>Notun / Yorumun</Text>
          <TextInput
            style={[styles.input, commentError ? styles.inputError : null]}
            placeholder="Film hakkında düşüncelerini yaz (en az 10 karakter)"
            placeholderTextColor={theme.colors.textSecondary}
            multiline
            maxLength={MAX_COMMENT_LENGTH}
            textAlignVertical="top"
            value={comment}
            onChangeText={(text) => {
              setComment(text);
              if (commentError) setCommentError('');
            }}
          />
          <View style={styles.inputFooter}>
            {commentError ? <Text style={styles.errorText}>{commentError}</Text> : <View />}
            <Text style={styles.counter}>
              {comment.length}/{MAX_COMMENT_LENGTH}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.watchedRow}
            onPress={() => setWatched((prev) => !prev)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={watched ? 'checkbox' : 'square-outline'}
              size={22}
              color={watched ? theme.colors.success : theme.colors.textSecondary}
            />
            <Text style={styles.watchedText}>Bu filmi izledim</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleSave} activeOpacity={0.8}>
            <Text style={styles.buttonText}>{savedReview ? 'Notu Güncelle' : 'Notu Kaydet'}</Text>
          </TouchableOpacity>
        </View>

        {/* Kaydedilen not */}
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
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  overview: { color: theme.colors.textSecondary, fontSize: theme.fontSize.md, lineHeight: 22 },
  formCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  starsRow: { flexDirection: 'row', alignItems: 'center' },
  star: { marginRight: theme.spacing.xs },
  ratingLabel: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: 'bold',
    marginLeft: theme.spacing.sm,
  },
  input: {
    minHeight: 110,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.sm,
    fontSize: theme.fontSize.md,
  },
  inputError: { borderColor: theme.colors.error },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.xs,
  },
  counter: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing.xs,
    flexShrink: 1,
  },
  watchedRow: { flexDirection: 'row', alignItems: 'center', marginTop: theme.spacing.md },
  watchedText: { color: theme.colors.text, fontSize: theme.fontSize.md, marginLeft: theme.spacing.sm },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    padding: theme.spacing.md,
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  buttonText: { color: theme.colors.text, fontWeight: 'bold', fontSize: theme.fontSize.md },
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
  savedComment: { color: theme.colors.textSecondary, fontSize: theme.fontSize.md, marginTop: theme.spacing.xs },
});