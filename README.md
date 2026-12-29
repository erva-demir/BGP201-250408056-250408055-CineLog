# 🎬 CineLog

**BGP 201 Mobil Programlama – Dönem Projesi**

React Native (Expo) + TypeScript + Firebase + TMDB API ile geliştirilmiş kişisel film keşif ve takip uygulaması.

## 👥 Proje ve Öğrenci Bilgileri

| Bilgi | Detay |
| :--- | :--- |
| **Proje Adı** | CineLog |
| **Ders** | BGP 201 – Mobil Programlama |
| **Depo Adı** | `BGP201-250408056-250408055-CineLog` |
| **Öğrenci 1** | Erva Demir (`250408056`) |
| **Öğrenci 2** | Nehir Coskun (`250408055`) |

## 🎯 Uygulamanın Amacı

**CineLog**, haftanın trend filmlerini keşfetmeyi, film aramayı, kişisel izleme listesini bulutta tutmayı ve filmlere puan ile not eklemeyi sağlayan bir mobil uygulamadır. Kullanıcı ne izleyeceğine karar veremediğinde rastgele film önerisi alabilir, fragman izleyebilir ve izleme alışkanlıklarını sinefil rozetleriyle takip edebilir.

## ✨ Özellik Listesi

### Temel Özellikler

* **Kayıt ve giriş (Firebase Authentication):** E-posta ve şifre ile kayıt, giriş, çıkış ve form doğrulama.
* **Keşfet (`HomeScreen`):** Haftalık trend filmler, 2 sütunlu `FlatList`, aşağı çekerek yenileme ve sayfalama.
* **Arama (`SearchScreen`):** Film adıyla arama, tür filtresi ve kategorilere göre gruplanmış `SectionList`.
* **Film Detayı (`DetailScreen`):** Afiş, özet, yıl, TMDB puanı, türler, listeye ekleme/çıkarma, kişisel puan ve not.
* **Listem (`WatchlistScreen`):** Firestore üzerinde ekleme, canlı listeleme, güncelleme ve silme; *Tümü / İzlenecek / İzlendi* filtreleri.
* **Profil (`ProfileScreen`):** Kullanıcı bilgileri, izleme istatistikleri ve çıkış.
* **Durum yönetimi:** Yükleniyor, hata ve boş liste durumları.

### Ek Özellikler

* **"Ne İzlesem?" çarkı:** `Animated` ile dönen klaket ve rastgele film önerisi.
* **"Senin İçin" önerileri:** İzleme listesindeki türlere göre film önerme ve trendleri sıralama.
* **Sinefil rozetleri:** İzlenen film sayısına göre *İzleyici Adayı, Yeni Başlayan, Film Kurdu, Sinefil Üstadı*.
* **Fragman ve paylaşım:** YouTube fragmanını açma (`Linking`) ve filmi paylaşma (`Share`).
* **Kamera ve galeri:** Profil fotoğrafı seçme, izin isteme ve izin reddini yönetme.
* **Avatarlar:** 23 hazır avatar veya kişiselleştirilebilir avatar.

## 📱 Ekran Görüntüleri

| Giriş | Keşfet | Arama | Film Detayı |
| :---: | :---: | :---: | :---: |
| <img src="docs/ekran-goruntuleri/giris.jpg" width="200" alt="Giriş ekranı"> | <img src="docs/ekran-goruntuleri/kesfet.jpg" width="200" alt="Keşfet ekranı"> | <img src="docs/ekran-goruntuleri/arama.jpg" width="200" alt="Arama ekranı"> | <img src="docs/ekran-goruntuleri/detay.jpg" width="200" alt="Film detay ekranı"> |

| Puan ve Not | Listem | Profil | Ne İzlesem? |
| :---: | :---: | :---: | :---: |
| <img src="docs/ekran-goruntuleri/degerlendirme.jpg" width="200" alt="Değerlendirme formu"> | <img src="docs/ekran-goruntuleri/listem.jpg" width="200" alt="Listem ekranı"> | <img src="docs/ekran-goruntuleri/profil.jpg" width="200" alt="Profil ekranı"> | <img src="docs/ekran-goruntuleri/ne-izlesem.jpg" width="200" alt="Ne İzlesem sonucu"> |

## 🎥 Demo Videosu

[Demo videosunu izle](docs/demo-video.mp4)

## 📊 Proje Sunumu

[Sunumu görüntüle](docs/sunum.pdf)

## 🛠 Kullanılan Kütüphaneler ve API'ler

| Alan | Kullanılan |
| :--- | :--- |
| **Çerçeve ve dil** | React Native (Expo), TypeScript |
| **Navigasyon** | `@react-navigation/native`, `native-stack`, `bottom-tabs` |
| **Arka uç** | Firebase Authentication, Cloud Firestore |
| **Film verisi** | [TMDB API](https://www.themoviedb.org/documentation/api) |
| **Avatar görselleri** | [DiceBear API](https://www.dicebear.com) |
| **Kamera ve galeri** | `expo-image-picker` |
| **İkonlar** | `@expo/vector-icons` (Ionicons) |

## 📂 Proje Klasör Yapısı

```text
BGP201-250408056-250408055-CineLog/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
├── .env                  # API anahtarları (GitHub'a yüklenmez)
├── .gitignore
├── README.md
├── assets/               # İkonlar ve avatar görselleri
├── docs/                 # Ekran görüntüleri ve demo videosu
└── src/
    ├── components/       # Tekrar kullanılan bileşenler
    ├── constants/        # Tema ve film türleri
    ├── context/          # Oturum bilgisi (AuthContext)
    ├── hooks/            # Kişisel tercihler (usePreferences)
    ├── navigation/       # AppNavigator, TabNavigator
    ├── screens/          # 7 ekran
    ├── services/         # TMDB ve Firebase işlemleri
    ├── types/            # Veri modelleri
    └── utils/            # Form doğrulama
```

## 🚀 Kurulum ve Çalıştırma Adımları

1. Depoyu klonlayın ve klasöre girin:

   ```bash
   git clone https://github.com/erva-demir/BGP201-250408056-250408055-CineLog.git
   cd BGP201-250408056-250408055-CineLog
   ```

2. Paketleri kurun:

   ```bash
   npm install
   ```

3. Ana klasörde `.env` dosyası oluşturup kendi anahtarlarınızı yazın:

   ```env
   EXPO_PUBLIC_TMDB_API_KEY=
   EXPO_PUBLIC_FIREBASE_API_KEY=
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   EXPO_PUBLIC_FIREBASE_APP_ID=
   ```

4. TypeScript kontrolü yapın (isteğe bağlı):

   ```bash
   npx tsc --noEmit
   ```

5. Uygulamayı başlatın ve QR kodu Expo Go ile okutun:

   ```bash
   npx expo start -c
   ```

## 👨‍💻 Görev Dağılımı

**Erva Demir (250408056)**

* TMDB API entegrasyonu (`src/services/api.ts`)
* Firebase Authentication ve oturum yönetimi (`AuthContext`, `LoginScreen`, `RegisterScreen`, form doğrulama)
* Navigasyon yapısı (`AppNavigator`, `TabNavigator`)
* `HomeScreen`: trend listesi, yenileme, sayfalama ve "Ne İzlesem?" çarkı
* `DetailScreen`: fragman ve paylaşım (`MovieActions`)
* `ProfileScreen`: istatistikler ve rozet sistemi
* Avatarlar: hazır avatarlar ve kişiselleştirilebilir avatar (`AvatarPickerModal`)
* README, `docs/` ve sunum/teslim hazırlığı

**Nehir Coskun (250408055)**

* Firestore altyapısı ve izleme listesi servisi (`src/services/watchlist.ts`)
* `WatchlistScreen`: canlı listeleme, filtreleme, güncelleme ve silme
* `ReviewForm`: puan ve not kaydetme
* "Senin İçin" önerileri (`recommendations.ts`, `usePreferences`, `ForYouRow`)
* Kamera ve galeri entegrasyonu, izin yönetimi
* `SearchScreen` iyileştirmeleri, arayüz testleri ve hata düzeltmeleri

## 🤖 Yapay Zekâ Kullanım Beyanı

Bu projede yapay zekâ araçlarından yardımcı olarak yararlanılmıştır. Kullanıldığı yerler: hata ayıklama (TypeScript tip uyuşmazlıkları ve Expo yapılandırması), arayüz tasarım önerileri, son kod düzenlemeleri (`any` tiplerinin kaldırılması ve gereksiz yorumların silinmesi), README düzenlemesi ve proje sunumunun hazırlanması. Üretilen ve önerilen tüm kodlar ekip üyeleri tarafından incelenmiş, test edilmiş ve projeye entegre edilmiştir.
