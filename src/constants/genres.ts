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
