import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import InputField from '../components/InputField';
import Logo from '../components/Logo';
import Icon from '../components/Icon';
import { GOOGLE_WEB_CLIENT_ID } from '../services/firebase';
import {
  loginWithEmailPassword,
  registerWithEmailVerification,
  signInWithGoogleIdToken,
  signInWithGoogleWebPopup,
  mapAuthErrorMessage,
} from '../services/authService';

/**
 * Mengambil modul native `@react-native-google-signin/google-signin` hanya pada Android/iOS
 * agar bundler Expo Web tidak gagal saat memuat modul Google Play Services.
 */
function getNativeGoogleSignIn() {
  if (Platform.OS === 'web') return null;
  try {
    return require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin');
  } catch {
    return null;
  }
}

/**
 * Layar Autentikasi (Login & Registrasi Mahasiswa).
 * Mendukung dua jalur utama:
 * 1. Email & Password (dengan pengiriman otomatis email verifikasi saat registrasi).
 * 2. Google Sign-In native (`@react-native-google-signin/google-signin` di Android/iOS tanpa error redirect URI,
 *    serta Popup `signInWithPopup` di Expo Web).
 */
export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [p, setP] = useState('');
  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [show, setShow] = useState(false);

  // Konfigurasi Google Play Services Credential Manager / OAuth 2.0 menggunakan Web Client ID (`client_type: 3`)
  // agar Google menerbitkan `idToken` yang valid untuk `GoogleAuthProvider.credential()` di Firebase Auth.
  useEffect(() => {
    const gsi = getNativeGoogleSignIn();
    if (gsi?.GoogleSignin) {
      gsi.GoogleSignin.configure({
        webClientId: GOOGLE_WEB_CLIENT_ID,
      });
    }
  }, []);

  /** Validasi input lokal sebelum mengirim permintaan Login atau Registrasi ke server Firebase Auth. */
  async function submitAuth() {
    setErr('');
    setInfo('');
    if (!emailInput.trim() || !p.trim()) {
      setErr('Alamat email dan kata sandi wajib diisi!');
      return;
    }

    if (mode === 'register') {
      if (!nama.trim() || !nim.trim()) {
        setErr('Nama lengkap dan NIM wajib dilengkapi untuk pendaftaran!');
        return;
      }
      // Kebijakan default Firebase Auth menolak kata sandi di bawah 6 karakter (`auth/weak-password`).
      if (p.trim().length < 6) {
        setErr('Kata sandi minimal 6 karakter sesuai standar keamanan Firebase.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmailPassword(emailInput, p);
      } else {
        await registerWithEmailVerification({
          name: nama,
          studentId: nim,
          email: emailInput,
          password: p,
        });
        setInfo('Pendaftaran berhasil! Email verifikasi telah dikirim ke inbox Anda.');
      }
    } catch (e) {
      setErr(mapAuthErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  /**
   * Menangani tombol "Masuk dengan Google Account" secara adaptif sesuai platform runtime:
   * - Di browser Web (`Platform.OS === 'web'`): popup resmi Firebase (`signInWithGoogleWebPopup`).
   * - Di Android/iOS: dialog native Google Play Services (`@react-native-google-signin/google-signin`)
   *   memakai Android OAuth client + SHA-1 dari `google-services.json` sehingga bebas error redirect URI / access blocked.
   */
  async function handleGoogleLogin() {
    setErr('');
    setInfo('');
    if (Platform.OS === 'web') {
      setGoogleLoading(true);
      try {
        await signInWithGoogleWebPopup();
      } catch (e) {
        setErr(mapAuthErrorMessage(e));
      } finally {
        setGoogleLoading(false);
      }
      return;
    }

    const gsi = getNativeGoogleSignIn();
    if (!gsi?.GoogleSignin) {
      setErr('Google Sign-In native tidak tersedia di perangkat ini.');
      return;
    }

    setGoogleLoading(true);
    try {
      await gsi.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      // Logout sesi Google SDK sementara agar pemilih akun Google selalu muncul saat login ulang.
      await gsi.GoogleSignin.signOut().catch(() => undefined);
      const result = await gsi.GoogleSignin.signIn();
      if (result.type === 'cancelled') {
        return;
      }
      const idToken = result.data?.idToken;
      if (!idToken) {
        setErr('ID Token Google tidak diterima. Pastikan Google Play Services aktif.');
        return;
      }
      await signInWithGoogleIdToken(idToken);
    } catch (e) {
      const errObj = e as { code?: string; message?: string };
      if (errObj?.code === gsi.statusCodes.SIGN_IN_CANCELLED) {
        return;
      }
      if (errObj?.code === gsi.statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        setErr('Google Play Services tidak tersedia atau perlu diperbarui di HP Anda.');
        return;
      }
      if (errObj?.code === gsi.statusCodes.IN_PROGRESS) {
        return;
      }
      setErr(mapAuthErrorMessage(e));
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={s.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={s.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.card}>
          <View style={s.logoWrap}>
            <Logo size="md" />
          </View>

          <View style={s.welcomeWrap}>
            <Text style={s.welcomeTitle}>
              {mode === 'login' ? 'Masuk ke HappyLearn' : 'Daftar & Verifikasi Email'}
            </Text>
            <Text style={s.welcomeSub}>
              {mode === 'login'
                ? 'Autentikasi terintegrasi Firebase Auth & Cloud Firestore'
                : 'Daftar menggunakan email aktif untuk menerima tautan verifikasi'}
            </Text>
          </View>

          <View style={s.tabWrap}>
            <TouchableOpacity
              onPress={() => {
                setMode('login');
                setErr('');
                setInfo('');
              }}
              style={[s.tabBtn, mode === 'login' && s.tabBtnActive]}
            >
              <Text style={[s.tabTxt, mode === 'login' && s.tabTxtActive]}>Masuk (Login)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setMode('register');
                setErr('');
                setInfo('');
              }}
              style={[s.tabBtn, mode === 'register' && s.tabBtnActive]}
            >
              <Text style={[s.tabTxt, mode === 'register' && s.tabTxtActive]}>Daftar Akun</Text>
            </TouchableOpacity>
          </View>

          {err ? (
            <View style={s.errAlert}>
              <Icon name="close" size={14} color="#b91c1c" />
              <Text style={s.errAlertTxt}>{err}</Text>
            </View>
          ) : null}

          {info ? (
            <View style={s.infoAlert}>
              <Icon name="check" size={14} color="#1f654d" />
              <Text style={s.infoAlertTxt}>{info}</Text>
            </View>
          ) : null}

          {mode === 'register' ? (
            <View>
              <InputField
                label="Nama Lengkap Mahasiswa"
                val={nama}
                onChangeText={(txt) => {
                  setNama(txt);
                  if (err) setErr('');
                }}
                placeholder="Contoh: Djie, Fernando S.V.W"
                iconName="edit"
              />
              <InputField
                label="Nomor Induk Mahasiswa (NIM)"
                val={nim}
                onChangeText={(txt) => {
                  setNim(txt);
                  if (err) setErr('');
                }}
                placeholder="10 Digit NIM BINUS"
                iconName="id"
              />
            </View>
          ) : null}

          <InputField
            label="Alamat Email"
            val={emailInput}
            onChangeText={(txt) => {
              setEmailInput(txt);
              if (err) setErr('');
            }}
            placeholder="nama@binus.ac.id atau email Google"
            iconName="mail"
          />

          <InputField
            label="Kata Sandi"
            val={p}
            onChangeText={(txt) => {
              setP(txt);
              if (err) setErr('');
            }}
            placeholder="Minimal 6 karakter"
            secureTextEntry={!show}
            iconName="lock"
            rightBtn={
              <TouchableOpacity onPress={() => setShow(!show)} style={s.showBtn}>
                <Text style={s.showTxt}>{show ? 'Sembunyikan' : 'Tampilkan'}</Text>
              </TouchableOpacity>
            }
          />

          <TouchableOpacity
            onPress={submitAuth}
            disabled={loading || googleLoading}
            activeOpacity={0.88}
            style={[s.btnSubmit, (loading || googleLoading) && { opacity: 0.75 }]}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <View style={s.btnContentRow}>
                <Text style={s.btnSubmitTxt}>
                  {mode === 'login' ? 'Masuk dengan Email' : 'Daftar & Kirim Verifikasi Email'}
                </Text>
                <Icon name="arrowRight" size={16} color="#ffffff" />
              </View>
            )}
          </TouchableOpacity>

          <View style={s.dividerRow}>
            <View style={s.dividerLine} />
            <Text style={s.dividerTxt}>atau lanjutkan dengan</Text>
            <View style={s.dividerLine} />
          </View>

          <TouchableOpacity
            onPress={handleGoogleLogin}
            disabled={googleLoading || loading}
            activeOpacity={0.85}
            style={[s.btnGoogle, (googleLoading || loading) && { opacity: 0.7 }]}
          >
            {googleLoading ? (
              <ActivityIndicator color="#1c1917" size="small" />
            ) : (
              <View style={s.btnContentRow}>
                <Icon name="google" size={17} color="#dc2626" />
                <Text style={s.btnGoogleTxt}>Masuk dengan Google Account</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={s.infoFoot}>
            <Text style={s.infoFootTxt}>Firebase Project: apps-hybrid ((default) Firestore)</Text>
            <Text style={s.infoFootSub}>Email Verification + Google OAuth + Cloud Firestore</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#faf7f2',
  },
  container: {
    flexGrow: 1,
    backgroundColor: '#faf7f2',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 4,
    borderBottomColor: '#d6d3d1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1c1917',
    marginBottom: 4,
  },
  welcomeSub: {
    fontSize: 11,
    color: '#78716c',
    textAlign: 'center',
    lineHeight: 16,
  },
  tabWrap: {
    flexDirection: 'row',
    backgroundColor: '#f5f0e8',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tabTxt: {
    fontSize: 12,
    fontWeight: '700',
    color: '#78716c',
  },
  tabTxtActive: {
    color: '#1f654d',
    fontWeight: '800',
  },
  errAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  errAlertTxt: {
    fontSize: 11,
    color: '#b91c1c',
    fontWeight: '600',
    flex: 1,
  },
  infoAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#e8f3ee',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  infoAlertTxt: {
    fontSize: 11,
    color: '#1f654d',
    fontWeight: '600',
    flex: 1,
  },
  showBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  showTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1f654d',
  },
  btnSubmit: {
    backgroundColor: '#1f654d',
    borderBottomWidth: 3,
    borderBottomColor: '#164e3b',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnSubmitTxt: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e7e5e4',
  },
  dividerTxt: {
    fontSize: 10.5,
    color: '#78716c',
    fontWeight: '600',
  },
  btnGoogle: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 3,
    borderBottomColor: '#d6d3d1',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  btnGoogleTxt: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#1c1917',
  },
  infoFoot: {
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f5f0e8',
  },
  infoFootTxt: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1f654d',
  },
  infoFootSub: {
    fontSize: 10,
    color: '#a8a29e',
    marginTop: 2,
  },
});
