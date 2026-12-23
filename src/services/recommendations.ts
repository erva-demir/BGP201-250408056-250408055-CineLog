// Kişisel öneriler: kullanıcının izleme listesindeki türlere göre Keşfet'i kişiselleştirir
import { getMovieGenreIds, getMoviesByGenre } from './api';
import { getWatchlistOnce, saveGenres } from './watchlist';
import { Movie } from '../types';

export interface UserPreferences {
  favoriteGenres: number[]; // En çok eklenen türler, çoktan aza (en fazla 3)
  watchlistIds: Set<number>; // Önerilerde tekrar gösterilmemesi için
}

// İzleme listesindeki türleri sayar ve en sevilen 3 türü bulur
export const getUserPreferences = async (uid: string): Promise<UserPreferences> => {
  const items = await getWatchlistOnce(uid);
  const counts = new Map<number, number>();

  for (const item of items) {
    let genreIds = item.genre_ids;

    // Tür bilgisi olmayan eski kayıtları TMDB'den bir kez tamamla
    if (!genreIds) {
      try {
        genreIds = await getMovieGenreIds(item.movieId);
        await saveGenres(uid, item.movieId, genreIds);
      } catch {
        genreIds = [];
      }
    }

    genreIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  }

  const favoriteGenres = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id);

  return { favoriteGenres, watchlistIds: new Set(items.map((i) => i.movieId)) };
};

// Trend filmleri sevilen türlere göre sıralar (1. tür 3 puan, 2. tür 2 puan, 3. tür 1 puan)
export const sortByFavoriteGenres = (movies: Movie[], favoriteGenres: number[]): Movie[] => {
  if (favoriteGenres.length === 0) return movies;

  const score = (movie: Movie) =>
    (movie.genre_ids ?? []).reduce((total, id) => {
      const rank = favoriteGenres.indexOf(id);
      return rank === -1 ? total : total + (3 - rank);
    }, 0);

  // Aynı puandaki filmler trend sırasını korur
  return movies
    .map((movie, index) => ({ movie, index, points: score(movie) }))
    .sort((a, b) => b.points - a.points || a.index - b.index)
    .map((entry) => entry.movie);
};

// "Senin İçin" şeridi: en sevilen türdeki popüler filmler (listede olanlar hariç)
export const getRecommendations = async (prefs: UserPreferences): Promise<Movie[]> => {
  if (prefs.favoriteGenres.length === 0) return [];
  const movies = await getMoviesByGenre(prefs.favoriteGenres[0], 1);
  return movies.filter((m) => !prefs.watchlistIds.has(m.id)).slice(0, 10);
};
