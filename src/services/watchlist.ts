// Firestore CRUD: users/{uid}/watchlist ve users/{uid}/reviews

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { Movie, Review } from '../types';

export interface WatchlistItem {
  id: string;
  movieId: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
  watched: boolean;
  addedAt: number;
  genre_ids?: number[]; // Kişisel öneriler için; eski kayıtlarda olmayabilir
}

const watchlistCollection = (uid: string) => collection(db, 'users', uid, 'watchlist');
const watchlistDoc = (uid: string, movieId: number) =>
  doc(db, 'users', uid, 'watchlist', String(movieId));
const reviewDoc = (uid: string, movieId: number) =>
  doc(db, 'users', uid, 'reviews', String(movieId));

// CREATE
export const addToWatchlist = async (uid: string, movie: Movie): Promise<void> => {
  const item: Omit<WatchlistItem, 'id'> = {
    movieId: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date ?? '',
    vote_average: movie.vote_average,
    overview: movie.overview ?? '',
    genre_ids: movie.genre_ids ?? [],
    watched: false,
    addedAt: Date.now(),
  };
  await setDoc(watchlistDoc(uid, movie.id), item);
};

// READ: onSnapshot ile canlı dinleme; listede değişiklik olunca onChange tekrar çağrılır
export const subscribeToWatchlist = (
  uid: string,
  onChange: (items: WatchlistItem[]) => void,
  onError: (message: string) => void,
): (() => void) => {
  const q = query(watchlistCollection(uid), orderBy('addedAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as WatchlistItem,
      );
      onChange(items);
    },
    () => onError('İzleme listesi yüklenemedi. İnternet bağlantınızı kontrol edin.'),
  );
};

// Listenin tamamını bir kez okur (öneri hesaplamak için)
export const getWatchlistOnce = async (uid: string): Promise<WatchlistItem[]> => {
  const snapshot = await getDocs(watchlistCollection(uid));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as WatchlistItem);
};

// Detay ekranındaki "Listeme Ekle" butonunun durumu için
export const isInWatchlist = async (uid: string, movieId: number): Promise<boolean> => {
  const snapshot = await getDoc(watchlistDoc(uid, movieId));
  return snapshot.exists();
};

// Listedeki kaydı Detay ekranına gönderilecek Movie nesnesine çevirir
export const toMovie = (item: WatchlistItem): Movie => ({
  id: item.movieId,
  title: item.title,
  poster_path: item.poster_path,
  release_date: item.release_date,
  vote_average: item.vote_average,
  overview: item.overview,
  genre_ids: item.genre_ids,
});

// UPDATE
export const setWatched = async (uid: string, movieId: number, watched: boolean) => {
  await updateDoc(watchlistDoc(uid, movieId), { watched });
};

// Tür bilgisi olmayan eski kaydı tamamlar
export const saveGenres = async (uid: string, movieId: number, genreIds: number[]) => {
  await updateDoc(watchlistDoc(uid, movieId), { genre_ids: genreIds });
};

// DELETE
export const removeFromWatchlist = async (uid: string, movieId: number) => {
  await deleteDoc(watchlistDoc(uid, movieId));
};

// İncelemeler (puan + not): setDoc aynı belgenin üzerine yazdığı için hem ekler hem günceller
export const saveReview = async (review: Review): Promise<void> => {
  await setDoc(reviewDoc(review.userId, review.movieId), review);
};

export const getReview = async (uid: string, movieId: number): Promise<Review | null> => {
  const snapshot = await getDoc(reviewDoc(uid, movieId));
  return snapshot.exists() ? (snapshot.data() as Review) : null;
};