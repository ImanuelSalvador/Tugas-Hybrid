import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { enableScreens } from 'react-native-screens';
import * as Haptics from 'expo-haptics';
import { onAuthStateChanged, type User } from 'firebase/auth';
import LoginScreen from './src/screens/LoginScreen';
import VerifyEmailScreen from './src/screens/VerifyEmailScreen';
import HomeScreen from './src/screens/HomeScreen';
import CoursesScreen from './src/screens/CoursesScreen';
import QuizScreen from './src/screens/QuizScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import Icon from './src/components/Icon';
import { auth } from './src/services/firebase';
import { logoutFirebase, toStudentProfile } from './src/services/authService';
import { fetchUserProfileFromFirestore } from './src/services/firestoreService';
import {
  INITIAL_STUDENT_PROFILE,
  type CourseItem,
  type StudentProfile,
  type TabRoute,
} from './src/data/coursesData';

// Aktifkan optimasi native Android Fragment / iOS UIViewController dari library `react-native-screens`.
enableScreens(true);

type RootTabParamList = {
  home: undefined;
  courses: undefined;
  quiz: undefined;
  profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const navigationRef = createNavigationContainerRef<RootTabParamList>();

/**
 * Root komponen aplikasi HappyLearn yang berperan sebagai pusat routing (`@react-navigation/bottom-tabs`)
 * dan gerbang autentikasi Firebase Auth.
 * Mengatur 4 state utama tampilan berdasarkan status Firebase Auth:
 * 1. Loading (`!authInitialized`): menunggu restorasi sesi dari AsyncStorage / IndexedDB.
 * 2. Belum Login (`!firebaseUser`): menampilkan `LoginScreen`.
 * 3. Belum Verifikasi Email (`!emailVerified`): mengunci akses ke `VerifyEmailScreen`.
 * 4. Terverifikasi (`emailVerified`): membuka dashboard React Navigation 4 tab (`home`, `courses`, `quiz`, `profile`).
 */
export default function App() {
  const [authInitialized, setAuthInitialized] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [userProfile, setUserProfile] = useState<StudentProfile>(INITIAL_STUDENT_PROFILE);
  const [pilihanMatkul, setPilihanMatkul] = useState<CourseItem | null>(null);

  useEffect(() => {
    // Listener real-time Firebase Auth yang otomatis terpanggil saat app boot, login, maupun logout.
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setFirebaseUser(currentUser);
      if (currentUser) {
        // Akun Google OAuth sudah terverifikasi oleh Google, tetap dicek lewat providerData agar akurat.
        const isGoogle = currentUser.providerData.some((p) => p.providerId === 'google.com');
        const verified = currentUser.emailVerified || isGoogle;
        setEmailVerified(verified);

        // Hidrasi tahap 1 (cepat/sinkron): bentuk profil langsung dari token Firebase Auth
        // supaya UI bisa langsung dirender tanpa menunggu respon jaringan Firestore.
        const baseProfile = toStudentProfile(currentUser);
        setUserProfile(baseProfile);

        // Hidrasi tahap 2 (asinkron): lengkapi data akademik (NIM, IPK, kelas) dari dokumen Firestore `users/{uid}`.
        const storedProfile = await fetchUserProfileFromFirestore(currentUser.uid).catch(
          () => null
        );
        if (storedProfile) {
          setUserProfile({ ...storedProfile, emailVerified: verified });
        }
      } else {
        setEmailVerified(false);
        setUserProfile(INITIAL_STUDENT_PROFILE);
        setPilihanMatkul(null);
      }
      setAuthInitialized(true);
    });

    // Cleanup listener saat komponen di-unmount untuk mencegah kebocoran memori (memory leak).
    return () => unsubscribe();
  }, []);

  /**
   * Callback eksplisit dari `VerifyEmailScreen` setelah pengguna mengklik tautan verifikasi.
   * PENTING (Non-obvious): Memanggil `user.reload()` di Firebase TIDAK memicu event `onAuthStateChanged`,
   * sehingga state `emailVerified` di `App` harus diperbarui manual lewat callback ini agar bisa masuk ke dashboard.
   */
  function handleVerifiedSuccess() {
    if (auth.currentUser) {
      setEmailVerified(true);
      setUserProfile(toStudentProfile(auth.currentUser));
    }
  }

  /** Berpindah tab secara terprogram melalui `navigationRef` resmi `@react-navigation/native`. */
  function navigateToTab(tab: TabRoute) {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => undefined);
    }
    if (navigationRef.isReady()) {
      navigationRef.navigate(tab);
    }
  }

  /** Sign out dari Firebase dan mereset pilihan matkul aktif. */
  async function handleLogout() {
    await logoutFirebase().catch(() => undefined);
    setPilihanMatkul(null);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.rootContainer} edges={['top', 'bottom', 'left', 'right']}>
        <StatusBar style="dark" />

        {/* Gerbang autentikasi & otorisasi berbasis kondisi sesi Firebase */}
        {!authInitialized ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1f654d" />
            <Text style={styles.loadingText}>Memuat sesi Firebase Auth...</Text>
          </View>
        ) : !firebaseUser ? (
          <LoginScreen />
        ) : !emailVerified ? (
          <VerifyEmailScreen
            email={firebaseUser.email || ''}
            onVerified={handleVerifiedSuccess}
          />
        ) : (
          <View style={styles.authenticatedContainer}>
            <NavigationContainer ref={navigationRef}>
              <Tab.Navigator
                initialRouteName="home"
                screenListeners={{
                  tabPress: () => {
                    if (Platform.OS !== 'web') {
                      Haptics.selectionAsync().catch(() => undefined);
                    }
                  },
                }}
                screenOptions={({ route }) => ({
                  headerShown: false,
                  tabBarActiveTintColor: '#1f654d',
                  tabBarInactiveTintColor: '#78716c',
                  tabBarStyle: styles.bottomTabBar,
                  tabBarLabelStyle: styles.tabBarLabel,
                  tabBarItemStyle: styles.tabBarItem,
                  tabBarIcon: ({ focused, color }) => (
                    <View
                      style={[
                        styles.tabIconContainer,
                        focused && styles.tabIconContainerActive,
                      ]}
                    >
                      <Icon name={route.name} size={20} color={color} />
                    </View>
                  ),
                })}
              >
                <Tab.Screen name="home" options={{ title: 'Beranda' }}>
                  {() => (
                    <HomeScreen
                      user={userProfile}
                      onNavigate={navigateToTab}
                      onPilihMatkul={setPilihanMatkul}
                    />
                  )}
                </Tab.Screen>

                <Tab.Screen name="courses" options={{ title: 'Silabus' }}>
                  {() => (
                    <CoursesScreen
                      user={userProfile}
                      onNavigate={navigateToTab}
                      courseAwal={pilihanMatkul}
                    />
                  )}
                </Tab.Screen>

                <Tab.Screen name="quiz" options={{ title: 'Kuis' }}>
                  {() => <QuizScreen user={userProfile} onNavigate={navigateToTab} />}
                </Tab.Screen>

                <Tab.Screen name="profile" options={{ title: 'Profil' }}>
                  {() => (
                    <ProfileScreen
                      user={userProfile}
                      onLogout={handleLogout}
                      onNavigate={navigateToTab}
                    />
                  )}
                </Tab.Screen>
              </Tab.Navigator>
            </NavigationContainer>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#faf7f2',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f654d',
  },
  authenticatedContainer: {
    flex: 1,
    backgroundColor: '#faf7f2',
  },
  bottomTabBar: {
    height: 64,
    backgroundColor: '#ffffff',
    borderTopWidth: 1.5,
    borderTopColor: '#e7e5e4',
    paddingTop: 4,
    paddingBottom: 6,
  },
  tabBarItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconContainer: {
    width: 38,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIconContainerActive: {
    backgroundColor: '#e8f3ee',
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
});
