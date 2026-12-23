import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getRecommendations, getUserPreferences } from '../services/recommendations';
import { Movie } from '../types';

// Keşfet ekranı için kişisel tercihler: sevilen türler ve "Senin İçin" önerileri
export const usePreferences = () => {
  const { user } = useAuth();
  const [favoriteGenres, setFavoriteGenres] = useState<number[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const favoriteGenresRef = useRef<number[]>([]); // Sıralama yapılırken en güncel değer okunur
  const isFirstFocus = useRef(true);

  // İzleme listesinden sevilen türleri bul ve öneri şeridini doldur
  const loadPreferences = useCallback(async () => {
    if (!user) return;
    try {
      const prefs = await getUserPreferences(user.uid);
      favoriteGenresRef.current = prefs.favoriteGenres;
      setFavoriteGenres(prefs.favoriteGenres);
      setRecommendations(await getRecommendations(prefs));
    } catch {
      setRecommendations([]); // Öneri alınamazsa Keşfet normal çalışmaya devam eder
    }
  }, [user]);

  // Başka sekmeden (ör. listeye film ekleyip) dönünce önerileri güncelle
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false; // İlk açılışta HomeScreen zaten yüklüyor
        return;
      }
      loadPreferences();
    }, [loadPreferences]),
  );

  return { favoriteGenres, favoriteGenresRef, recommendations, loadPreferences };
};
