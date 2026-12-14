import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import {
  checkVerificationStatus,
  resendVerificationEmail,
  logoutFirebase,
  mapAuthErrorMessage,
} from '../services/authService';

interface VerifyEmailScreenProps {
  email: string;
  /** Dipanggil ketika `user.reload()` mengonfirmasi `emailVerified === true` agar App membuka dashboard. */
  onVerified: () => void;
}

/**
 * Layar gerbang wajib bagi pengguna Email/Password yang belum mengklik tautan verifikasi email.
 * Selama berada di layar ini, seluruh akses subkoleksi Cloud Firestore juga dikunci oleh `firestore.rules`
 * hingga token JWT Firebase Auth benar-benar memuat klaim `email_verified == true`.
 */
export default function VerifyEmailScreen({ email, onVerified }: VerifyEmailScreenProps) {
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [infoMsg, setInfoMsg] = useState(
    'Tautan verifikasi telah dikirim ke email Anda. Klik tautan di inbox/spam lalu tekan tombol cek status di bawah.'
  );
  const [errMsg, setErrMsg] = useState('');

  /**
   * Memaksa penyegaran profil pengguna dari server (`checkVerificationStatus` -> `user.reload()`).
   * Bila sukses terverifikasi, `onVerified()` memperbarui state di `App.tsx`.
   */
  async function handleCheckStatus() {
    setErrMsg('');
    setChecking(true);
    try {
      const { verified } = await checkVerificationStatus();
      if (verified) {
        onVerified();
      } else {
        setErrMsg('Email masih belum terverifikasi. Pastikan Anda sudah klik link di inbox/spam.');
      }
    } catch (e) {
      setErrMsg(mapAuthErrorMessage(e));
    } finally {
      setChecking(false);
    }
  }

  /** Memicu pengiriman ulang tautan verifikasi email resmi Firebase Auth (`sendEmailVerification`). */
  async function handleResend() {
    setErrMsg('');
    setResending(true);
    try {
      await resendVerificationEmail();
      setInfoMsg('Email verifikasi baru berhasil dikirim ulang. Periksa folder inbox atau spam.');
    } catch (e) {
      setErrMsg(mapAuthErrorMessage(e));
    } finally {
      setResending(false);
    }
  }

  /** Logout dari akun sementara; otomatis mengembalikan tampilan ke `LoginScreen` via `onAuthStateChanged`. */
  async function handleSignOut() {
    await logoutFirebase().catch(() => undefined);
  }

  return (
    <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
      <View style={s.card}>
        <View style={s.logoWrap}>
          <Logo size="md" />
        </View>

        <View style={s.iconCircle}>
          <Icon name="mailOpen" size={32} color="#1f654d" />
        </View>

        <Text style={s.title}>Verifikasi Email Diperlukan</Text>
        <Text style={s.subtitle}>Akun Firebase terdaftar untuk alamat email:</Text>

        <View style={s.emailBox}>
          <Icon name="mail" size={14} color="#1f654d" />
          <Text style={s.emailText}>{email}</Text>
        </View>

        {infoMsg ? (
          <View style={s.infoAlert}>
            <Text style={s.infoAlertTxt}>{infoMsg}</Text>
          </View>
        ) : null}

        {errMsg ? (
          <View style={s.errAlert}>
            <Icon name="close" size={14} color="#b91c1c" />
            <Text style={s.errAlertTxt}>{errMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          onPress={handleCheckStatus}
          disabled={checking}
          activeOpacity={0.88}
          style={[s.btnPrimary, checking && { opacity: 0.7 }]}
        >
          {checking ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <View style={s.btnRow}>
              <Icon name="shield" size={16} color="#ffffff" />
              <Text style={s.btnPrimaryTxt}>Saya Sudah Verifikasi (Cek Status)</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleResend}
          disabled={resending}
          activeOpacity={0.85}
          style={[s.btnSecondary, resending && { opacity: 0.7 }]}
        >
          {resending ? (
            <ActivityIndicator color="#1f654d" size="small" />
          ) : (
            <View style={s.btnRow}>
              <Icon name="refresh" size={15} color="#1f654d" />
              <Text style={s.btnSecondaryTxt}>Kirim Ulang Tautan Verifikasi</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSignOut} activeOpacity={0.8} style={s.btnLogout}>
          <Text style={s.btnLogoutTxt}>Keluar / Gunakan Akun Lain</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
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
    alignItems: 'center',
  },
  logoWrap: {
    marginBottom: 18,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#e8f3ee',
    borderWidth: 2,
    borderColor: '#a7f3d0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1c1917',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12,
    color: '#78716c',
    textAlign: 'center',
    marginBottom: 8,
  },
  emailBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e8f3ee',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
  },
  emailText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1f654d',
  },
  infoAlert: {
    width: '100%',
    backgroundColor: '#faf7f2',
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  infoAlertTxt: {
    fontSize: 11,
    color: '#57534e',
    lineHeight: 16,
    textAlign: 'center',
  },
  errAlert: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 14,
  },
  errAlertTxt: {
    fontSize: 11,
    color: '#b91c1c',
    fontWeight: '600',
    flex: 1,
  },
  btnPrimary: {
    width: '100%',
    backgroundColor: '#1f654d',
    borderBottomWidth: 3,
    borderBottomColor: '#164e3b',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnPrimaryTxt: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  btnSecondary: {
    width: '100%',
    backgroundColor: '#e8f3ee',
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  btnSecondaryTxt: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1f654d',
  },
  btnLogout: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  btnLogoutTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#b91c1c',
  },
});
