// Arama ekranındaki tür filtreleri (id'ler TMDB tür kodlarıdır; 0 = filtre yok)
export interface GenreOption {
  id: number;
  name: string;
}

export const GENRES: GenreOption[] = [
  { id: 0, name: 'Tümü' },
  { id: 28, name: 'Aksiyon' },
  { id: 878, name: 'Bilim Kurgu' },
  { id: 18, name: 'Dram' },
  { id: 35, name: 'Komedi' },
  { id: 53, name: 'Gerilim' },
  { id: 27, name: 'Korku' },
];

// TMDB film türlerinin Türkçe adları (öneri başlığında kullanılır)
export const GENRE_NAMES: Record<number, string> = {
  28: 'Aksiyon',
  12: 'Macera',
  16: 'Animasyon',
  35: 'Komedi',
  80: 'Suç',
  99: 'Belgesel',
  18: 'Dram',
  10751: 'Aile',
  14: 'Fantastik',
  36: 'Tarih',
  27: 'Korku',
  10402: 'Müzik',
  9648: 'Gizem',
  10749: 'Romantik',
  878: 'Bilim Kurgu',
  10770: 'TV Filmi',
  53: 'Gerilim',
  10752: 'Savaş',
  37: 'Vahşi Batı',
};

// Tür kodlarını Türkçe adlara çevirir; max kadarını döndürür (ör. ["Bilim Kurgu", "Aksiyon"])
export const getGenreNames = (genreIds: number[] | undefined, max = 2): string[] =>
  (genreIds ?? [])
    .map((id) => GENRE_NAMES[id])
    .filter((name): name is string => Boolean(name))
    .slice(0, max);
