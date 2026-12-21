import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { Review } from '../types';
import { MAX_COMMENT_LENGTH, validateComment, validateRating } from '../utils/validation';

export interface ReviewInput {
  rating: number;
  comment: string;
  watched: boolean;
}

interface ReviewFormProps {
  initialReview: Review | null;
  onSubmit: (input: ReviewInput) => Promise<boolean>;
}

const STARS = [1, 2, 3, 4, 5];
const RATING_LABELS = ['', 'Çok kötü', 'Kötü', 'Orta', 'İyi', 'Mükemmel'];

// 1-5 yıldız, yorum ve "izledim" kutusundan oluşan doğrulamalı değerlendirme formu
export default function ReviewForm({ initialReview, onSubmit }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [watched, setWatched] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [commentError, setCommentError] = useState('');
  const [saving, setSaving] = useState(false);

  // Daha önce kaydedilmiş not varsa formu onunla doldur
  useEffect(() => {
    if (initialReview) {
      setRating(initialReview.rating);
      setComment(initialReview.comment);
      setWatched(initialReview.watched);
    }
  }, [initialReview]);

  // Önce doğrula, hata yoksa notu üst bileşene (DetailScreen) gönder
  const handleSave = async () => {
    const ratingCheck = validateRating(rating);
    const commentCheck = validateComment(comment);
    setRatingError(ratingCheck.error);
    setCommentError(commentCheck.error);
    if (!ratingCheck.isValid || !commentCheck.isValid) return;

    setSaving(true);
    await onSubmit({ rating, comment: comment.trim(), watched });
    setSaving(false);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Senin Değerlendirmen</Text>

      <Text style={styles.label}>Puanın</Text>
      <View style={styles.starsRow}>
        {STARS.map((value) => (
          <TouchableOpacity
            key={value}
            onPress={() => {
              setRating(value);
              if (ratingError) setRatingError('');
            }}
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

      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={saving} activeOpacity={0.8}>
        {saving ? (
          <ActivityIndicator size="small" color={theme.colors.text} />
        ) : (
          <Text style={styles.buttonText}>{initialReview ? 'Notu Güncelle' : 'Notu Kaydet'}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  heading: { color: theme.colors.text, fontSize: theme.fontSize.lg, fontWeight: 'bold' },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing.md,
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
  inputFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: theme.spacing.xs },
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
});