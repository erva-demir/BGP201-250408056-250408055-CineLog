import { Movie } from '../types';

const API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface TMDBResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export const getTrendingMovies = async (page: number = 1): Promise<TMDBResponse> => {
  if (!API_KEY) {
    throw new Error('TMDB API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }

  const response = await fetch(
    `${BASE_URL}/trending/movie/week?api_key=${API_KEY}&language=tr-TR&page=${page}`
  );

  if (!response.ok) {
    throw new Error(`Trend filmler alınamadı (Hata Kodu: ${response.status})`);
  }

  const data: TMDBResponse = await response.json();
  return data;
};

export const searchMovies = async (query: string, page: number = 1): Promise<Movie[]> => {
  if (!API_KEY) {
    throw new Error('TMDB API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }

  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return [];
  }

  const encodedQuery = encodeURIComponent(trimmedQuery);
  const response = await fetch(
    `${BASE_URL}/search/movie?api_key=${API_KEY}&language=tr-TR&query=${encodedQuery}&page=${page}`
  );

  if (!response.ok) {
    throw new Error(`Arama sonuçları alınamadı (Hata Kodu: ${response.status})`);
  }

  const data: TMDBResponse = await response.json();
  return data.results;
};
export const getMoviesByGenre = async (genreId: number, page: number = 1): Promise<Movie[]> => {
  if (!API_KEY) {
    throw new Error('TMDB API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }

  const response = await fetch(
    `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=tr-TR&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`
  );

  if (!response.ok) {
    throw new Error(`Kategori filmleri alınamadı (Hata Kodu: ${response.status})`);
  }

  const data: TMDBResponse = await response.json();
  return data.results;
};

interface TMDBVideo {
  key: string;
  site: string;
  type: string;
}

// Filmin YouTube fragman kodunu döndürür; Türkçe yoksa İngilizceye bakar, hiç yoksa null
export const getMovieTrailerKey = async (movieId: number): Promise<string | null> => {
  if (!API_KEY) {
    throw new Error('TMDB API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }

  for (const language of ['tr-TR', 'en-US']) {
    const response = await fetch(
      `${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=${language}`
    );
    if (!response.ok) {
      throw new Error(`Fragman bilgisi alınamadı (Hata Kodu: ${response.status})`);
    }
    const data: { results: TMDBVideo[] } = await response.json();
    const youtube = data.results.filter((v) => v.site === 'YouTube');
    const trailer = youtube.find((v) => v.type === 'Trailer') ?? youtube[0];
    if (trailer) return trailer.key;
  }
  return null;
};

// Filmin tür kodlarını getirir (eski izleme listesi kayıtlarını tamamlamak için)
export const getMovieGenreIds = async (movieId: number): Promise<number[]> => {
  if (!API_KEY) {
    throw new Error('TMDB API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }
  const response = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=tr-TR`);
  if (!response.ok) {
    throw new Error(`Film bilgisi alınamadı (Hata Kodu: ${response.status})`);
  }
  const data: { genres: { id: number }[] } = await response.json();
  return data.genres.map((g) => g.id);
};
