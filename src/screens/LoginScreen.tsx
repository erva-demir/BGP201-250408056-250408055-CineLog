import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  DimensionValue,
  Easing,
  Image,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FirebaseError } from 'firebase/app';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { validateEmail, validatePassword } from '../utils/validation';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Arka plan poster duvarı için sinematik film afişleri (TMDB)
const BG_POSTERS = [
  'https://image.tmdb.org/t/p/w342/qJ2tW6WMUDux911r6m7haRef0WH.jpg', // The Dark Knight
  'https://image.tmdb.org/t/p/w342/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', // Interstellar
  'https://image.tmdb.org/t/p/w342/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', // Inception
  'https://image.tmdb.org/t/p/w342/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', // Fight Club
  'https://image.tmdb.org/t/p/w342/3bhkrj58Vtu7enYsRolD1fZdja1.jpg', // The Godfather
  'https://image.tmdb.org/t/p/w342/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg', // Pulp Fiction
  'https://image.tmdb.org/t/p/w342/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg', // LOTR
  'https://image.tmdb.org/t/p/w342/saHP97rTPS5eLmrLQEcANmKrsFl.jpg', // Forrest Gump
  'https://image.tmdb.org/t/p/w342/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', // The Matrix
  'https://image.tmdb.org/t/p/w342/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg', // LOTR Fellowship
  'https://image.tmdb.org/t/p/w342/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', // Parasite
  'https://image.tmdb.org/t/p/w342/velWPhVMQeQKcxggNEU8YmIo52R.jpg', // Green Mile
];

// --- Kesintisiz Arka Plan Kar Yağışı Bileşeni ---
const SNOW_COUNT = 38;

function SnowOverlay({ enabled }: { enabled: boolean }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: SNOW_COUNT }, (_, i) => ({
        id: i,
        left: Math.random() * SCREEN_WIDTH,
        size: Math.random() * 3.8 + 1.8,
        opacity: Math.random() * 0.55 + 0.3,
        duration: Math.random() * 5500 + 5500, // 5.5 - 11 sn
        startProgress: Math.random(), // Ekran açılır açılmaz her yerde kar olsun
        drift: (Math.random() - 0.5) * 40,
        anim: new Animated.Value(0),
      })),
    []
  );

  useEffect(() => {
    if (!enabled) return;

    const loops = flakes.map((flake) => {
      flake.anim.setValue(0);
      return Animated.loop(
        Animated.timing(flake.anim, {
          toValue: 1,
          duration: flake.duration,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
    });

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [enabled, flakes]);

  if (!enabled) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {flakes.map((flake) => {
        // Her kar tanesi ekranın farklı yüksekliğinden başlayıp sonsuza dek döner
        const translateY = flake.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-30 + flake.startProgress * SCREEN_HEIGHT, SCREEN_HEIGHT + 30],
        });
        const translateX = flake.anim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, flake.drift, 0],
        });

        return (
          <Animated.View
            key={flake.id}
            style={{
              position: 'absolute',
              left: flake.left,
              top: 0,
              width: flake.size,
              height: flake.size,
              borderRadius: flake.size / 2,
              backgroundColor: '#f8fafc',
              opacity: flake.opacity,
              transform: [{ translateY }, { translateX }],
            }}
          />
        );
      })}
    </View>
  );
}

// Doğal, yumuşak ve kabarık kar yığını (e-posta kutusunun üstü için)
const SNOW_MOUNDS: { left: DimensionValue; width: number; height: number }[] = [
  { left: '2%', width: 42, height: 10 },
  { left: '13%', width: 54, height: 13 },
  { left: '28%', width: 48, height: 11 },
  { left: '42%', width: 58, height: 14 },
  { left: '60%', width: 46, height: 11 },
  { left: '74%', width: 52, height: 13 },
  { left: '86%', width: 38, height: 10 },
];

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);

  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // --- İnteraktif Kar Topu Animasyon Değerleri ---
  const ballPos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const ballScale = useRef(new Animated.Value(0)).current;
  const ballOpacity = useRef(new Animated.Value(0)).current;
  const pileScaleY = useRef(new Animated.Value(1)).current;
  const currentY = useRef(0);

  // Topu her koşulda (bırakıldığında veya iptal edildiğinde) düşürüp yok eden ortak fonksiyon
  const dropAndMeltSnowball = (lastDy: number) => {
    Animated.parallel([
      Animated.timing(ballPos.y, {
        toValue: lastDy + 210,
        duration: 600,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(ballScale, {
        toValue: 0.08,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(ballOpacity, {
        toValue: 0,
        duration: 580,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Sıfırla ki bir sonraki dokunuşta eski yerde görünmesin
      ballOpacity.setValue(0);
      ballScale.setValue(0);
      Animated.timing(pileScaleY, {
        toValue: 1,
        duration: 850,
        useNativeDriver: true,
      }).start();
    });
  };

  const snowPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false, // ScrollView araya girip topu dondurmasın

      onPanResponderGrant: (evt) => {
        // Önceki yarım kalan animasyon varsa durdur
        ballPos.stopAnimation();
        ballScale.stopAnimation();
        ballOpacity.stopAnimation();

        const startX = evt.nativeEvent.locationX;
        currentY.current = -14;
        ballPos.setValue({ x: startX - 16, y: -14 });
        ballOpacity.setValue(0.95);
        Animated.parallel([
          Animated.spring(ballScale, {
            toValue: 0.72,
            useNativeDriver: true,
          }),
          Animated.timing(pileScaleY, {
            toValue: 0.55,
            duration: 180,
            useNativeDriver: true,
          }),
        ]).start();
      },

      onPanResponderMove: (evt, gestureState) => {
        const distance = Math.min(
          Math.hypot(gestureState.dx, gestureState.dy) / 100,
          1
        );
        currentY.current = gestureState.dy - 14;
        ballPos.setValue({
          x: evt.nativeEvent.locationX - 16,
          y: currentY.current,
        });
        ballScale.setValue(0.72 + distance * 0.55);
      },

      onPanResponderRelease: (_evt, gestureState) => {
        dropAndMeltSnowball(gestureState.dy);
      },

      // Takılma bug'ını çözen kritik kısım: iOS dokunmayı iptal ederse de top düşüp kaybolur
      onPanResponderTerminate: () => {
        dropAndMeltSnowball(currentY.current);
      },
    })
  ).current;

  const handleLogin = async () => {
    const emailCheck = validateEmail(email);
    const passwordCheck = validatePassword(password);

    setEmailError(emailCheck.error);
    setPasswordError(passwordCheck.error);

    if (!emailCheck.isValid || !passwordCheck.isValid) return;

    try {
      setSubmitting(true);
      await login(email, password);
    } catch (error) {
      const code = error instanceof FirebaseError ? error.code : '';
      let message = 'Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        message = 'E-posta adresi veya şifre hatalı.';
      } else if (code === 'auth/too-many-requests') {
        message = 'Çok fazla başarısız deneme yaptınız. Lütfen biraz bekleyin.';
      }
      Alert.alert('Giriş Hatası', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* 1. KATMAN: Hafif eğik film afişi duvarı */}
      <View style={styles.posterWall} pointerEvents="none">
        {BG_POSTERS.map((uri, index) => (
          <Image
            key={index}
            source={{ uri }}
            style={styles.posterTile}
            resizeMode="cover"
          />
        ))}
      </View>

      {/* 2. KATMAN: Koyu sinematik karartma perdesi */}
      <View style={styles.backdropOverlay} pointerEvents="none" />

      {/* 3. KATMAN: Kesintisiz kar yağışı */}
      <SnowOverlay enabled={snowEnabled} />

      {/* Sağ üst kar aç/kapat butonu */}
      <TouchableOpacity
        style={styles.snowToggle}
        onPress={() => setSnowEnabled((prev) => !prev)}
        activeOpacity={0.7}
      >
        <Ionicons
          name="snow"
          size={20}
          color={snowEnabled ? '#ffffff' : 'rgba(255,255,255,0.4)'}
        />
      </TouchableOpacity>

      {/* 4. KATMAN: Ana içerik */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo ve Sinematik Başlık */}
          <View style={styles.brandSection}>
            <View style={styles.logoBadge}>
              <Ionicons name="film" size={28} color="#fff" />
            </View>
            <Text style={styles.logo}>CINELOG</Text>
            <Text style={styles.subtitle}>Film ve Dizi Takip Asistanı</Text>
          </View>

          {/* Cam Efektli Giriş Kartı */}
          <View style={styles.glassCard}>
            <View style={styles.snowInputWrapper}>
              {snowEnabled && (
                <View
                  style={styles.snowCapHitbox}
                  {...snowPanResponder.panHandlers}
                >
                  {/* Doğal kabarık kar tümsekleri */}
                  <Animated.View
                    style={[
                      styles.snowMoundsRow,
                      { transform: [{ scaleY: pileScaleY }] },
                    ]}
                    pointerEvents="none"
                  >
                    {SNOW_MOUNDS.map((mound, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.snowMound,
                          {
                            left: mound.left,
                            width: mound.width,
                            height: mound.height,
                          },
                        ]}
                      />
                    ))}
                  
                  {/* Sağ üst köşede oturan minik kardan adam */}
                  <View style={styles.snowman} pointerEvents="none">
                    {/* Kafa */}
                    <View style={styles.snowmanHead}>
                      <View style={styles.snowmanEyeLeft} />
                      <View style={styles.snowmanEyeRight} />
                      <View style={styles.snowmanNose} />
                    </View>
                    {/* Kırmızı atkı */}
                    <View style={styles.snowmanScarf} />
                    {/* Gövde */}
                    <View style={styles.snowmanBody}>
                      <View style={styles.snowmanButton} />
                      <View style={[styles.snowmanButton, { top: 8 }]} />
                    </View>
                  </View>
                </Animated.View>
                  
                  {/* Sürükleyince oluşan kartopu */}
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.snowball,
                      {
                        opacity: ballOpacity,
                        transform: [
                          { translateX: ballPos.x },
                          { translateY: ballPos.y },
                          { scale: ballScale },
                        ],
                      },
                    ]}
                  />
                </View>
              )}

              <View style={[styles.inputBox, emailError ? styles.inputBoxError : null]}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color="#a1a1aa"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="E-posta adresiniz"
                  placeholderTextColor="#71717a"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (emailError) setEmailError('');
                  }}
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                />
              </View>
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

            {/* Şifre Input */}
            <View
              style={[
                styles.inputBox,
                styles.passwordBox,
                passwordError ? styles.inputBoxError : null,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={19}
                color="#a1a1aa"
                style={styles.inputIcon}
              />
              <TextInput
                ref={passwordInputRef}
                style={styles.input}
                placeholder="Şifreniz"
                placeholderTextColor="#71717a"
                secureTextEntry={!showPassword}
                returnKeyType="done"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError('');
                }}
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#a1a1aa"
                />
              </TouchableOpacity>
            </View>
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

            {/* Giriş Butonu */}
            <TouchableOpacity
              style={[styles.button, submitting && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={submitting}
              activeOpacity={0.85}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.buttonInner}>
                  <Text style={styles.buttonText}>Giriş Yap</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </View>
              )}
            </TouchableOpacity>

            {/* Alt Yönlendirme */}
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              disabled={submitting}
              style={styles.linkContainer}
            >
              <Text style={styles.linkText}>
                Hesabın yok mu?{' '}
                <Text style={styles.linkHighlight}>Kayıt Ol</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  flex: {
    flex: 1,
  },
  posterWall: {
    position: 'absolute',
    top: -60,
    left: -40,
    right: -40,
    bottom: -60,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    opacity: 0.35,
    transform: [{ rotate: '-8deg' }, { scale: 1.15 }],
  },
  posterTile: {
    width: (SCREEN_WIDTH + 80) / 3 - 8,
    height: (SCREEN_HEIGHT + 120) / 4 - 8,
    margin: 4,
    borderRadius: 10,
  },
  backdropOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 9, 11, 0.78)',
  },
  snowToggle: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    right: 20,
    zIndex: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 40,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoBadge: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 10,
  },
  logo: {
    fontSize: 34,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 4,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#a1a1aa',
    letterSpacing: 0.4,
  },
  glassCard: {
    backgroundColor: 'rgba(24, 24, 27, 0.78)',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 12,
  },
  snowInputWrapper: {
    position: 'relative',
    marginTop: 8,
  },
  snowCapHitbox: {
    position: 'absolute',
    top: -12,
    left: 6,
    right: 6,
    height: 22,
    zIndex: 15,
    justifyContent: 'flex-end',
  },
  snowMoundsRow: {
    position: 'relative',
    width: '100%',
    height: 14,
    overflow: 'visible',
  },
  snowMound: {
    position: 'absolute',
    bottom: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: 'rgba(245, 248, 255, 0.92)',
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
  },
  snowball: {
    position: 'absolute',
    top: -4,
    left: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 7,
    elevation: 8,
  },
  // Minik kardan adam stilleri (e-posta kutusu sağ üst köşesi)
  snowman: {
    position: 'absolute',
    right: 12,
    bottom: 6, // Kar tümseklerinin üstünde durur
    alignItems: 'center',
    zIndex: 12,
  },
  snowmanHead: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#f8fafc',
    position: 'relative',
    zIndex: 2,
  },
  snowmanEyeLeft: {
    position: 'absolute',
    top: 4,
    left: 3.5,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#18181b',
  },
  snowmanEyeRight: {
    position: 'absolute',
    top: 4,
    right: 3.5,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#18181b',
  },
  snowmanNose: {
    position: 'absolute',
    top: 7,
    left: 6,
    width: 5,
    height: 2.5,
    borderRadius: 1.5,
    backgroundColor: '#f97316', // Turuncu havuç burun
  },
  snowmanScarf: {
    width: 13,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: theme.colors.primary, // CineLog kırmızısı atkı
    marginTop: -2,
    zIndex: 3,
  },
  snowmanBody: {
    width: 20,
    height: 18,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    marginTop: -2,
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  snowmanButton: {
    position: 'absolute',
    top: 4,
    width: 2.5,
    height: 2.5,
    borderRadius: 1.25,
    backgroundColor: '#27272a',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(9, 9, 11, 0.72)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 14,
    height: 54,
  },
  passwordBox: {
    marginTop: 14,
  },
  inputBoxError: {
    borderColor: theme.colors.error,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    height: '100%',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  button: {
    backgroundColor: theme.colors.primary,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  linkContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkText: {
    color: '#a1a1aa',
    fontSize: 14,
  },
  linkHighlight: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
});