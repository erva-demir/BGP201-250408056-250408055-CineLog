import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { IMAGE_BASE_URL } from '../services/api';
import { Movie } from '../types';

interface MoviePickerModalProps {
  visible: boolean;
  movies: Movie[];
  onClose: () => void;
  onSelect: (movie: Movie) => void;
}

// "Ne İzlesem?" çarkı: listeden rastgele bir film seçip animasyonla gösterir
export default function MoviePickerModal({ visible, movies, onClose, onSelect }: MoviePickerModalProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rollingTitle, setRollingTitle] = useState('');
  const [pickedMovie, setPickedMovie] = useState<Movie | null>(null);

  const spinValue = useRef(new Animated.Value(0)).current;
  const popValue = useRef(new Animated.Value(0.85)).current;
  const rollInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSpin = () => {
    if (movies.length === 0) return;
    setIsSpinning(true);
    setPickedMovie(null);
    spinValue.setValue(0);
    popValue.setValue(0.85);

    // Çekiliş gibi hızlı değişen film isimleri
    rollInterval.current = setInterval(() => {
      const randomTemp = movies[Math.floor(Math.random() * movies.length)];
      setRollingTitle(randomTemp.title);
    }, 90);

    // Çark 3 tur döner (~1.4 sn), sonra film seçilir
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 1400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      if (rollInterval.current) clearInterval(rollInterval.current);
      setPickedMovie(movies[Math.floor(Math.random() * movies.length)]);
      setIsSpinning(false);
      Animated.spring(popValue, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
    });
  };

  // Modal açılınca çarkı başlat; kapanınca zamanlayıcıyı temizle
  useEffect(() => {
    if (visible) startSpin();
    return () => {
      if (rollInterval.current) clearInterval(rollInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const spinInterpolate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1080deg'],
  });

  const pickedPosterUrl = pickedMovie?.poster_path
    ? `${IMAGE_BASE_URL}${pickedMovie.poster_path}`
    : null;
  const pickedYear = pickedMovie?.release_date ? pickedMovie.release_date.slice(0, 4) : '—';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!isSpinning) onClose();
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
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
                  onPress={() => pickedMovie && onSelect(pickedMovie)}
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
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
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
