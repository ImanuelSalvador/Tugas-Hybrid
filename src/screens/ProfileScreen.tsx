import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import Icon from '../components/Icon';
import {
  INITIAL_STUDENT_PROFILE,
  type StudentProfile,
  type TabRoute,
} from '../data/coursesData';

/**
 * Academic student profile and Firebase Auth + Firestore dossier screen.
 * Displays Firebase UID, verified email state, auth provider, and sign out trigger.
 *
 * @author AI Assistant Collaboration
 */
interface ProfileScreenProps {
  user?: StudentProfile;
  onLogout?: () => void;
  onNavigate?: (tab: TabRoute) => void;
}

export default function ProfileScreen({ user, onLogout }: ProfileScreenProps) {
  const [activeMetricDetail, setActiveMetricDetail] = useState<string | null>(null);
  const [isFirebaseExpanded, setIsFirebaseExpanded] = useState(true);
  const [copiedBanner, setCopiedBanner] = useState('');

  /** Menyalin nilai (UID / Email) ke clipboard sistem via `expo-clipboard` + umpan balik haptik. */
  async function handleCopyValue(label: string, value: string) {
    if (!value) return;
    await Clipboard.setStringAsync(value);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    setCopiedBanner(`${label} disalin ke clipboard!`);
    setTimeout(() => setCopiedBanner(''), 2500);
  }

  // Menggabungkan data default mahasiswa dengan profil dinamis hasil autentikasi Firebase / Firestore.
  const profileRecord: StudentProfile = {
    ...INITIAL_STUDENT_PROFILE,
    ...(user || {}),
  };

  // Fallback inisial 2 huruf apabila pengguna login lewat Email/Password (yang tidak memiliki `photoURL`).
  const initials = (profileRecord.name || 'FD')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <ScrollView
      style={styles.profileContainer}
      contentContainerStyle={styles.contentPad}
      showsVerticalScrollIndicator={false}
    >
      {/* Kartu Header Profil: menampilkan foto profil Google Sign-In (`photoURL`) bila ada, atau lingkaran inisial */}
      <View style={styles.profileCard}>
        {profileRecord.photoURL ? (
          <Image source={{ uri: profileRecord.photoURL }} style={styles.avatarPhoto} />
        ) : (
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}
        <Text style={styles.studentNameText}>{profileRecord.name}</Text>
        <Text style={styles.studentNIMText}>
          NIM: {profileRecord.studentId} • Kelas: {profileRecord.classGroup || 'LA95'}
        </Text>
        <TouchableOpacity
          onPress={() => handleCopyValue('Alamat Email', profileRecord.email)}
          activeOpacity={0.8}
          style={styles.emailPill}
        >
          <Icon name="shield" size={13} color="#1f654d" />
          <Text style={styles.studentEmailText}>
            {profileRecord.email} ({profileRecord.emailVerified ? 'Verified' : 'Pending'})
          </Text>
        </TouchableOpacity>
        {copiedBanner ? (
          <Text style={{ fontSize: 10, color: '#1f654d', fontWeight: '700', marginTop: 6 }}>
            {copiedBanner}
          </Text>
        ) : null}
      </View>

      <View style={styles.statsOverviewGrid}>
        <TouchableOpacity
          onPress={() =>
            setActiveMetricDetail('IPK 3.85: Total 18 SKS A dan 4 SKS A- pada semester berjalan.')
          }
          activeOpacity={0.8}
          style={[
            styles.statMetricCard,
            activeMetricDetail?.includes('IPK') && styles.statMetricCardActive,
          ]}
        >
          <Text style={styles.statMetricVal}>3.85</Text>
          <Text style={styles.statMetricLbl}>IPK Kumulatif</Text>
          <Text style={styles.clickHintText}>Tap rincian</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            setActiveMetricDetail(
              'SKS Lulus 72: Prasyarat kelulusan sarjana (146 SKS) terpenuhi 49.3%.'
            )
          }
          activeOpacity={0.8}
          style={[
            styles.statMetricCard,
            activeMetricDetail?.includes('SKS') && styles.statMetricCardActive,
          ]}
        >
          <Text style={styles.statMetricVal}>72</Text>
          <Text style={styles.statMetricLbl}>SKS Lulus</Text>
          <Text style={styles.clickHintText}>Tap rincian</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            setActiveMetricDetail(
              'Provider: ' +
                (profileRecord.provider === 'google.com' ? 'Google Account' : 'Email Verified')
            )
          }
          activeOpacity={0.8}
          style={[
            styles.statMetricCard,
            activeMetricDetail?.includes('Provider') && styles.statMetricCardActive,
          ]}
        >
          <Text style={styles.statMetricVal}>
            {profileRecord.provider === 'google.com' ? 'Google' : 'Email'}
          </Text>
          <Text style={styles.statMetricLbl}>Auth Provider</Text>
          <Text style={styles.clickHintText}>Tap rincian</Text>
        </TouchableOpacity>
      </View>

      {activeMetricDetail ? (
        <View style={styles.metricDetailBanner}>
          <Text style={styles.metricDetailText}>Rincian: {activeMetricDetail}</Text>
          <TouchableOpacity onPress={() => setActiveMetricDetail(null)} style={{ padding: 2 }}>
            <Icon name="close" size={12} color="#1f654d" />
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.dossierSection}>
        <Text style={styles.sectionHeaderTitle}>Informasi Akun & Akademik</Text>

        <TouchableOpacity
          onPress={() => profileRecord.uid && handleCopyValue('Firebase UID', profileRecord.uid)}
          activeOpacity={0.75}
          style={styles.dossierRow}
        >
          <Text style={styles.dossierLabel}>Firebase UID (Tap salin)</Text>
          <Text style={styles.dossierValue}>
            {profileRecord.uid ? `${profileRecord.uid.slice(0, 14)}...` : '-'}
          </Text>
        </TouchableOpacity>

        <View style={styles.dossierRow}>
          <Text style={styles.dossierLabel}>Metode Autentikasi</Text>
          <Text style={styles.dossierValue}>
            {profileRecord.provider === 'google.com' ? 'Google OAuth 2.0' : 'Email & Password'}
          </Text>
        </View>

        <View style={styles.dossierRow}>
          <Text style={styles.dossierLabel}>Kampus Institusi</Text>
          <Text style={styles.dossierValue}>BINUS University Semarang</Text>
        </View>

        <View style={styles.dossierRow}>
          <Text style={styles.dossierLabel}>Status Verifikasi</Text>
          <View style={styles.activeStatusBadge}>
            <Text style={styles.activeStatusText}>
              {profileRecord.emailVerified ? 'Email Terverifikasi' : 'Belum Verifikasi'}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => setIsFirebaseExpanded(!isFirebaseExpanded)}
        activeOpacity={0.88}
        style={styles.stitchCard}
      >
        <View style={styles.stitchHeaderRow}>
          <View style={styles.stitchBadge}>
            <Icon name="shield" size={12} color="#f59e0b" />
            <Text style={styles.stitchBadgeText}>FIREBASE INTEGRATION</Text>
          </View>
          <Text style={styles.stitchStatusText}>
            {isFirebaseExpanded ? 'Tutup Detail' : 'Lihat Detail'}
          </Text>
        </View>
        <Text style={styles.stitchTitle}>Project apps-hybrid ((default) Firestore)</Text>
        <Text style={styles.stitchDesc}>
          Terhubung dengan Firebase Authentication (Verify Email & Google Sign-In) serta Cloud
          Firestore Database dengan aturan keamanan token email_verified.
        </Text>

        {isFirebaseExpanded ? (
          <View style={styles.tokenSpecBox}>
            <Text style={styles.tokenSpecHeader}>Koleksi Cloud Firestore:</Text>
            <Text style={styles.tokenSpecItem}>• users/{'{uid}'} (Profil & Auth Provider)</Text>
            <Text style={styles.tokenSpecItem}>• users/{'{uid}'}/bookmarks (Kursus Tersimpan)</Text>
            <Text style={styles.tokenSpecItem}>• users/{'{uid}'}/rpsProgress (Checklist RPS)</Text>
            <Text style={styles.tokenSpecItem}>• users/{'{uid}'}/quizAttempts (Riwayat Nilai)</Text>
          </View>
        ) : null}
      </TouchableOpacity>

      <TouchableOpacity onPress={onLogout} activeOpacity={0.85} style={styles.logoutButton}>
        <Icon name="close" size={14} color="#b91c1c" />
        <Text style={styles.logoutButtonText}>Keluar dari Akun (Logout)</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profileContainer: {
    flex: 1,
    backgroundColor: '#faf7f2',
  },
  contentPad: {
    padding: 16,
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 4,
    borderBottomColor: '#d6d3d1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarPhoto: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    borderColor: '#1f654d',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#1f654d',
    borderBottomWidth: 4,
    borderBottomColor: '#164e3b',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarInitials: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  studentNameText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1c1917',
    marginBottom: 2,
  },
  studentNIMText: {
    fontSize: 12,
    color: '#78716c',
    marginBottom: 8,
    fontWeight: '600',
  },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e8f3ee',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  studentEmailText: {
    fontSize: 11,
    color: '#1f654d',
    fontWeight: '700',
  },
  statsOverviewGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  statMetricCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 3.5,
    borderBottomColor: '#d6d3d1',
  },
  statMetricCardActive: {
    borderColor: '#1f654d',
    backgroundColor: '#e8f3ee',
  },
  statMetricVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1f654d',
  },
  statMetricLbl: {
    fontSize: 10,
    color: '#78716c',
    fontWeight: '600',
    marginTop: 2,
  },
  clickHintText: {
    fontSize: 8,
    color: '#a8a29e',
    marginTop: 4,
    fontWeight: '600',
  },
  metricDetailBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e8f3ee',
    borderWidth: 1.5,
    borderColor: '#1f654d',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
  },
  metricDetailText: {
    fontSize: 11,
    color: '#1f654d',
    fontWeight: '700',
    flex: 1,
    lineHeight: 16,
  },
  dossierSection: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 4,
    borderBottomColor: '#d6d3d1',
  },
  sectionHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1c1917',
    marginBottom: 14,
  },
  dossierRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f0e8',
  },
  dossierLabel: {
    fontSize: 11,
    color: '#78716c',
    fontWeight: '500',
  },
  dossierValue: {
    fontSize: 11,
    color: '#1c1917',
    fontWeight: '700',
  },
  activeStatusBadge: {
    backgroundColor: '#e8f3ee',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activeStatusText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1f654d',
  },
  stitchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 3.5,
    borderBottomColor: '#d6d3d1',
  },
  stitchHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stitchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fffbeb',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  stitchBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#b45309',
    letterSpacing: 0.5,
  },
  stitchStatusText: {
    fontSize: 10,
    color: '#1f654d',
    fontWeight: '700',
  },
  stitchTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1c1917',
    marginBottom: 4,
  },
  stitchDesc: {
    fontSize: 11,
    color: '#78716c',
    lineHeight: 16,
  },
  tokenSpecBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f5f0e8',
    backgroundColor: '#faf7f2',
    padding: 10,
    borderRadius: 10,
    gap: 4,
  },
  tokenSpecHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1c1917',
    marginBottom: 4,
  },
  tokenSpecItem: {
    fontSize: 10,
    color: '#57534e',
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fef2f2',
    borderWidth: 1.5,
    borderColor: '#fca5a5',
    paddingVertical: 13,
    borderRadius: 16,
    marginBottom: 28,
  },
  logoutButtonText: {
    color: '#b91c1c',
    fontWeight: '800',
    fontSize: 12,
  },
});
