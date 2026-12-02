import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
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

export default function App() {
  const [authInitialized, setAuthInitialized] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [userProfile, setUserProfile] = useState<StudentProfile>(INITIAL_STUDENT_PROFILE);
  const [tabAktif, setTabAktif] = useState<TabRoute>('home');
  const [pilihanMatkul, setPilihanMatkul] = useState<CourseItem | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setFirebaseUser(currentUser);
      if (currentUser) {
        const isGoogle = currentUser.providerData.some((p) => p.providerId === 'google.com');
        const verified = currentUser.emailVerified || isGoogle;
        setEmailVerified(verified);

        const baseProfile = toStudentProfile(currentUser);
        setUserProfile(baseProfile);

        const storedProfile = await fetchUserProfileFromFirestore(currentUser.uid).catch(
          () => null
        );
        if (storedProfile) {
          setUserProfile({ ...storedProfile, emailVerified: verified });
        }
      } else {
        setEmailVerified(false);
        setUserProfile(INITIAL_STUDENT_PROFILE);
        setTabAktif('home');
      }
      setAuthInitialized(true);
    });

    return () => unsubscribe();
  }, []);

  function handleVerifiedSuccess() {
    if (auth.currentUser) {
      setEmailVerified(true);
      setUserProfile(toStudentProfile(auth.currentUser));
    }
  }

  async function handleLogout() {
    await logoutFirebase().catch(() => undefined);
    setTabAktif('home');
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.rootContainer} edges={['top', 'bottom', 'left', 'right']}>
        <StatusBar style="dark" />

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
            <View style={styles.pageBody}>
              {tabAktif === 'home' ? (
                <HomeScreen
                  user={userProfile}
                  onNavigate={setTabAktif}
                  onPilihMatkul={setPilihanMatkul}
                />
              ) : null}

              {tabAktif === 'courses' ? (
                <CoursesScreen
                  user={userProfile}
                  onNavigate={setTabAktif}
                  courseAwal={pilihanMatkul}
                />
              ) : null}

              {tabAktif === 'quiz' ? (
                <QuizScreen user={userProfile} onNavigate={setTabAktif} />
              ) : null}

              {tabAktif === 'profile' ? (
                <ProfileScreen
                  user={userProfile}
                  onLogout={handleLogout}
                  onNavigate={setTabAktif}
                />
              ) : null}
            </View>

            <View style={styles.bottomTabBar}>
              <TouchableOpacity
                onPress={() => setTabAktif('home')}
                activeOpacity={0.8}
                style={styles.tabBarItem}
              >
                <View
                  style={[
                    styles.tabIconContainer,
                    tabAktif === 'home' && styles.tabIconContainerActive,
                  ]}
                >
                  <Icon
                    name="home"
                    size={20}
                    color={tabAktif === 'home' ? '#1f654d' : '#78716c'}
                  />
                </View>
                <Text style={[styles.tabBarLabel, tabAktif === 'home' && styles.tabBarLabelActive]}>
                  Beranda
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTabAktif('courses')}
                activeOpacity={0.8}
                style={styles.tabBarItem}
              >
                <View
                  style={[
                    styles.tabIconContainer,
                    tabAktif === 'courses' && styles.tabIconContainerActive,
                  ]}
                >
                  <Icon
                    name="courses"
                    size={20}
                    color={tabAktif === 'courses' ? '#1f654d' : '#78716c'}
                  />
                </View>
                <Text
                  style={[styles.tabBarLabel, tabAktif === 'courses' && styles.tabBarLabelActive]}
                >
                  Silabus
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTabAktif('quiz')}
                activeOpacity={0.8}
                style={styles.tabBarItem}
              >
                <View
                  style={[
                    styles.tabIconContainer,
                    tabAktif === 'quiz' && styles.tabIconContainerActive,
                  ]}
                >
                  <Icon
                    name="quiz"
                    size={20}
                    color={tabAktif === 'quiz' ? '#1f654d' : '#78716c'}
                  />
                </View>
                <Text style={[styles.tabBarLabel, tabAktif === 'quiz' && styles.tabBarLabelActive]}>
                  Kuis
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTabAktif('profile')}
                activeOpacity={0.8}
                style={styles.tabBarItem}
              >
                <View
                  style={[
                    styles.tabIconContainer,
                    tabAktif === 'profile' && styles.tabIconContainerActive,
                  ]}
                >
                  <Icon
                    name="profile"
                    size={20}
                    color={tabAktif === 'profile' ? '#1f654d' : '#78716c'}
                  />
                </View>
                <Text
                  style={[styles.tabBarLabel, tabAktif === 'profile' && styles.tabBarLabelActive]}
                >
                  Profil
                </Text>
              </TouchableOpacity>
            </View>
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
  pageBody: {
    flex: 1,
  },
  bottomTabBar: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#ffffff',
    borderTopWidth: 1.5,
    borderTopColor: '#e7e5e4',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabBarItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  tabIconContainer: {
    width: 38,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  tabIconContainerActive: {
    backgroundColor: '#e8f3ee',
  },
  tabBarLabel: {
    fontSize: 10,
    color: '#78716c',
    fontWeight: '700',
  },
  tabBarLabelActive: {
    color: '#1f654d',
    fontWeight: '800',
  },
});
