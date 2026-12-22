# 🎬 CineLog

**BGP 201 Mobil Programlama – Dönem Projesi**

React Native (Expo) + TypeScript + Firebase + TMDB API ile geliştirilmiş kişisel film takip ve keşif uygulaması.

## 👥 Proje ve Öğrenci Bilgileri

| Bilgi | Detay |
| :--- | :--- |
| **Proje Adı** | CineLog |
| **Ders** | BGP 201 – Mobil Programlama |
| **Depo Adı** | `BGP201-250408056-250408055-CineLog` |
| **Öğrenci 1** | Erva Demir (`250408056`) |
| **Öğrenci 2** | Nehir Coskun (`250408055`) |

## 🎯 Uygulamanın Amacı

**CineLog**, sinemaseverlerin haftalık trend filmleri keşfetmesini, istediği filmleri aramasını, kişisel izleme listesini bulut ortamında yönetmesini, filmlere özel puan ve notlar eklemesini sağlayan modern bir mobil uygulamadır. Kullanıcılar ayrıca kararsız kaldıklarında rastgele film önerisi alabilir, fragman izleyebilir ve izleme alışkanlıklarını sinefil rozetleriyle takip edebilirler.

## ✨ Özellik Listesi

### Temel Özellikler

* **Kullanıcı Kimlik Doğrulama (Firebase Auth):** E-posta ve şifre ile kayıt olma, giriş yapma, form doğrulama ve güvenli çıkış yapma.
* **Keşfet (`HomeScreen`):** TMDB API üzerinden haftalık trend filmlerin `FlatList` ile 2 sütunlu listelenmesi, aşağı çekerek yenileme (pull-to-refresh) ve sayfalama (pagination).
* **Arama (`SearchScreen`):** TMDB API üzerinden dinamik film arama, yükleniyor ve boş sonuç durumları.
* **Film Detayı (`DetailScreen`):** Afiş, özet, yıl, TMDB puanı, izleme listesine ekleme/çıkarma ve kişisel yorum/puan kaydetme.
* **İzleme Listem (`WatchlistScreen`):** Firestore üzerinde gerçek zamanlı CRUD işlemleri (ekleme, listeleme, izlendi olarak güncelleme, silme) ve *Tümü / İzlenecek / İzlendi* filtreleri.
* **Profil (`ProfileScreen`):** Kullanıcı bilgileri, çıkış yapma ve canlı izleme istatistikleri.

### Ek Özellikler ve Bonuslar

* **Sinefil Seviye & Rozet Sistemi:** İzlenen film sayısına göre dinamik rozet (*İzleyici Adayı, Yeni Başlayan, Film Kurdu, Sinefil Üstadı*), tahmini izleme süresi ve ortalama TMDB puanı.
* **YouTube Fragman İzleme & Paylaşım:** `DetailScreen` üzerinden tek dokunuşla YouTube fragmanını açma (`Linking`) ve WhatsApp/sosyal medya paylaşımı (`Share` API).
* **"Ne İzlesem?" Rastgele Film Çarkı:** `HomeScreen` sağ alt köşede yüzen buton (FAB), `Animated` API ile dönen klaket çarkı ve rastgele film önerisi modalı.
* **Kamera & Galeri ile Profil Fotoğrafı (Bonus):** İzin yönetimiyle birlikte cihaz kamerasından fotoğraf çekme veya galeriden profil fotoğrafı seçme.

## 🛠 Kullanılan Kütüphaneler ve API'ler

* **Çerçeve & Dil:** React Native (Expo), TypeScript
* **Navigasyon:** `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
* **Arka Uç & Veritabanı:** Firebase (Authentication & Cloud Firestore)
* **Harici API:** [TMDB (The Movie Database) API](https://www.themoviedb.org/documentation/api)
* **İkon & Arayüz:** `@expo/vector-icons` (Ionicons), ortak tema yapısı (`src/constants/theme.ts`)
* **Cihaz Donanımı:** `expo-image-picker` (Kamera ve galeri izin/seçim yönetimi)

## 📂 Proje Klasör Yapısı
BGP201-250408056-250408055-CineLog/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
├── .env                  # Gizli API/Firebase anahtarları (GitHub'a yüklenmez)
├── .gitignore
├── README.md
├── docs/                 # Ekran görüntüleri, sunum ve demo videosu
└── src/
├── components/       # Tekrar kullanılan bileşenler (MovieCard, ReviewForm, MovieActions vb.)
├── constants/        # Tema ve renk tanımları (theme.ts)
├── context/          # Paylaşılan state (AuthContext.tsx)
├── navigation/       # AppNavigator.tsx, TabNavigator.tsx
├── screens/          # 7 Ekran: Login, Register, Home, Search, Detail, Watchlist, Profile
├── services/         # api.ts, firebase.ts, watchlist.ts
├── types/            # TypeScript veri modelleri
└── utils/            # Doğrulama fonksiyonları (validation.ts)

## 🚀 Kurulum ve Çalıştırma Adımları

1. **Depoyu klonlayın:**
   ```bash
   git clone [https://github.com/erva-demir/BGP201-250408056-250408055-CineLog.git](https://github.com/erva-demir/BGP201-250408056-250408055-CineLog.git)
   cd BGP201-250408056-250408055-CineLog

   TypeScript kontrolü yapın:
   npx tsc --noEmit

   Uygulamayı başlatın:
   npx expo start -c
   
   Açılan QR kodu telefonunuzdaki Expo Go uygulaması ile okutarak çalıştırabilirsiniz.

   👨‍💻 Görev Dağılımı
Ekip Üyesi	Sorumluluk Alanları

Erva Demir (250408056)	
• TMDB API entegrasyonu (src/services/api.ts) — trend filmler ve arama servisleri


• Firebase Authentication & oturum yönetimi (AuthContext.tsx, LoginScreen, RegisterScreen, form doğrulama ve çıkış yapma)


• Navigasyon yapısı (AppNavigator.tsx, TabNavigator.tsx — Stack + Tab navigasyon)


• HomeScreen — 2 sütunlu FlatList, aşağı çekerek yenileme (pull-to-refresh), sayfalama (pagination) ve "Ne İzlesem?" klaket çarkı animasyonu


• DetailScreen — YouTube fragman izleme (Linking) ve sosyal medya paylaşım (Share API / MovieActions) özellikleri


• ProfileScreen — sinefil istatistikleri ve dinamik seviye rozet sistemi


• README.md dokümantasyonu, docs/ altyapısı ve proje sunum/teslim hazırlığı

Nehir (250408055)	
• Firestore altyapısı ve izleme listesi CRUD servisi (src/services/watchlist.ts)


• WatchlistScreen — gerçek zamanlı listeleme, izlendi/izlenecek filtreleme, güncelleme ve silme


• ReviewForm — film puanlama ve kişisel not kaydetme yapısı


• Kamera & galeri entegrasyonu (expo-image-picker) — izin yönetimiyle profil fotoğrafı seçme ve yükleme


• SearchScreen iyileştirmeleri, arayüz testleri ve hata düzeltmeleri (bugfix)

📱 Ekran Görüntüleri
(Arayüz güncellemeleri tamamlandıktan sonra final ekran görüntüleri docs/ klasörüne eklenecektir.)

🎥 Demo Videosu
Demo Video (2-3 dk): docs/demo-video.mp4 (Arayüz güncellemelerinden sonra eklenecektir)

🤖 Yapay Zekâ Kullanım Beyanı
Bu proje geliştirilirken hata ayıklama (TypeScript tip uyuşmazlıkları ve Expo yapılandırması), arayüz tasarım önerileri, ve README.md dokümantasyonunun düzenlenmesi aşamalarında yapay zekâ araçlarından yardımcı olarak faydalanılmıştır. Üretilen ve önerilen tüm kodlar ekip üyeleri tarafından incelenmiş, test edilmiş ve projeye entegre edilmiştir.