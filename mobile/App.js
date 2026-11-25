import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, StatusBar, Alert, Image, Text, ActivityIndicator, Animated, TouchableOpacity, Modal, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import Header from './src/components/Header';
import BottomTabBar from './src/components/BottomTabBar';
import AreaSelectorModal from './src/components/AreaSelectorModal';

import HomeScreen from './src/screens/HomeScreen';
import JobBoardScreen from './src/screens/JobBoardScreen';
import MyBookingsScreen from './src/screens/MyBookingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import MistriDetailModal from './src/screens/MistriDetailModal';
import LoginModal from './src/screens/LoginModal';
import RegisterModal from './src/screens/RegisterModal';
import ForgotPasswordModal from './src/screens/ForgotPasswordModal';
import AuthGateScreen from './src/screens/AuthGateScreen';

import {
  getCurrentCoordinates,
  getPersistedArea,
  savePersistedArea,
  getCoordinatesForArea,
} from './src/services/locationService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerForPushNotificationsAsync } from './src/services/notificationService';
import { apiRequest } from './src/services/api';
import { THEME } from './src/config';

const CURRENT_APP_VERSION = '1.0.0';

function MainAppContent() {
  const { user, isMistri, loading } = useAuth();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState('home');

  // Gated Auth Landing state (allows guest exploration or requires login)
  const [isGuestMode, setIsGuestMode] = useState(false);

  // Location & Area state (Persistent across app restarts)
  const [currentArea, setCurrentArea] = useState('ঢাকা');
  const [userCoords, setUserCoords] = useState(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [showAreaModal, setShowAreaModal] = useState(false);

  // Selected Mistri for detail & booking
  const [selectedMistri, setSelectedMistri] = useState(null);
  const [openInBookingMode, setOpenInBookingMode] = useState(false);

  // Auth Modals state
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // In-App APK Update State (Allows seamless update outside Google Play Store)
  const [updateInfo, setUpdateInfo] = useState(null);

  // Professional Launch Splash Screen state
  const [isSplashScreen, setIsSplashScreen] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Restore saved area and guest mode on startup
  useEffect(() => {
    async function initSavedData() {
      try {
        const savedArea = await getPersistedArea();
        if (savedArea && savedArea.name) {
          setCurrentArea(savedArea.name);
          if (savedArea.coords) {
            setUserCoords(savedArea.coords);
          }
        }

        const savedGuest = await AsyncStorage.getItem('@mistriq_guest_mode');
        if (savedGuest === 'true') {
          setIsGuestMode(true);
        }
      } catch (e) {
        // silent
      }
    }
    initSavedData();
  }, []);

  // Check for app update silently on launch
  useEffect(() => {
    checkAppUpdate();
  }, []);

  const checkAppUpdate = async () => {
    try {
      const data = await apiRequest('/api/app-version');
      if (data && data.latestVersion && data.latestVersion !== CURRENT_APP_VERSION) {
        setUpdateInfo(data);
      }
    } catch (e) {
      // silent
    }
  };

  useEffect(() => {
    // Show splash branding with official logo for 1.8 seconds on launch
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        setIsSplashScreen(false);
      });
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  // Auto request location silently on launch ONLY if no saved area exists
  useEffect(() => {
    async function checkLocationOnStart() {
      const savedArea = await getPersistedArea();
      if (!savedArea || !savedArea.name) {
        handleDetectGPS();
      }
    }
    checkLocationOnStart();
  }, []);

  // Register push notifications when user logs in or launches app
  useEffect(() => {
    if (user) {
      registerForPushNotificationsAsync().catch(() => {});
    }
  }, [user]);

  const handleDetectGPS = async () => {
    setIsDetectingLocation(true);
    const result = await getCurrentCoordinates();
    setIsDetectingLocation(false);

    if (result.hasPermission && result.coords) {
      setUserCoords(result.coords);
      const addr = result.address || 'জিপিএস লোকেশন';
      setCurrentArea(addr);
      await savePersistedArea(addr, result.coords);
    }
  };

  const handleSelectArea = (area, coords) => {
    setShowAreaModal(false);
    setCurrentArea(area);
    const targetCoords = coords || getCoordinatesForArea(area);
    if (targetCoords) {
      setUserCoords(targetCoords);
    }
    savePersistedArea(area, targetCoords).catch(() => {});
  };

  const handleSelectGPSFromModal = async () => {
    setShowAreaModal(false);
    await handleDetectGPS();
  };

  // 1. Full-screen Launch Splash Branding
  if (isSplashScreen) {
    return (
      <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={styles.splashContent}>
          <Image
            source={require('./assets/splash_brand.jpg')}
            style={styles.splashImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.splashFooter}>
          <ActivityIndicator size="small" color="#0A5C36" style={{ marginBottom: 12 }} />
          <Text style={styles.splashTagline}>১০০% যাচাইকৃত ও বিশ্বস্ত কারিগর সেবা</Text>
          <Text style={styles.splashVersion}>v1.0.0 (Official)</Text>
        </View>
      </Animated.View>
    );
  }

  // 2. Auth Gate Landing Screen: Shown on launch / logout when user is not logged in
  if (!user && !isGuestMode) {
    return (
      <SafeAreaView style={styles.safeContainer} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <AuthGateScreen
          onOpenLogin={() => setShowLogin(true)}
          onOpenRegister={() => setShowRegister(true)}
          onExploreGuest={() => setIsGuestMode(true)}
        />

        {/* Login Modal */}
        <LoginModal
          visible={showLogin}
          onClose={() => setShowLogin(false)}
          onOpenRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
          onOpenForgotPassword={() => {
            setShowLogin(false);
            setShowForgotPassword(true);
          }}
        />

        {/* Register Modal */}
        <RegisterModal
          visible={showRegister}
          onClose={() => setShowRegister(false)}
          onOpenLogin={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
        />

        {/* Forgot Password OTP Modal */}
        <ForgotPasswordModal
          visible={showForgotPassword}
          onClose={() => setShowForgotPassword(false)}
          onOpenLogin={() => {
            setShowForgotPassword(false);
            setShowLogin(true);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Website-Style Brand Header */}
      <Header
        currentArea={currentArea}
        user={user}
        isDetectingLocation={isDetectingLocation}
        onSelectArea={() => setShowAreaModal(true)}
        onRefreshLocation={handleDetectGPS}
        onOpenLogin={() => setShowLogin(true)}
        onOpenBookings={() => setActiveTab('bookings')}
      />

      {/* Screen Views */}
      <View style={styles.screenContainer}>
        {activeTab === 'home' && (
          <HomeScreen
            user={user}
            currentArea={currentArea}
            userCoords={userCoords}
            onOpenMistriDetail={(mistri) => {
              setOpenInBookingMode(false);
              setSelectedMistri(mistri);
            }}
            onOpenBooking={(mistri) => {
              if (!user) {
                Alert.alert(
                  'লগইন প্রয়োজন',
                  'মিস্ত্রি বুক করার জন্য অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন অথবা নতুন অ্যাকাউন্ট তৈরি করুন।',
                  [
                    { text: 'বাতিল', style: 'cancel' },
                    { text: 'লগইন / রেজিস্টার', onPress: () => setShowLogin(true) },
                  ]
                );
                return;
              }
              setOpenInBookingMode(true);
              setSelectedMistri(mistri);
            }}
            onSelectAreaModal={() => setShowAreaModal(true)}
            onUseGPS={handleDetectGPS}
            isDetectingGPS={isDetectingLocation}
          />
        )}

        {activeTab === 'jobs' && (
          <JobBoardScreen
            currentUser={user}
            onRequireLogin={() => setShowLogin(true)}
          />
        )}

        {activeTab === 'bookings' && (
          <MyBookingsScreen
            currentUser={user}
            onRequireLogin={() => setShowLogin(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            onRequireLogin={() => setShowLogin(true)}
            onLogoutSuccess={() => {
              setIsGuestMode(false);
              setActiveTab('home');
            }}
          />
        )}
      </View>

      {/* Bottom Tab Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMistri={isMistri}
      />

      {/* Area & GPS Selector Modal */}
      <AreaSelectorModal
        visible={showAreaModal}
        selectedArea={currentArea}
        onClose={() => setShowAreaModal(false)}
        onSelectArea={handleSelectArea}
        onUseGPS={handleSelectGPSFromModal}
        isDetectingGPS={isDetectingLocation}
      />

      {/* Mistri Detail & Booking Modal */}
      {selectedMistri && (
        <MistriDetailModal
          visible={!!selectedMistri}
          mistri={selectedMistri}
          currentUser={user}
          initialHireMode={openInBookingMode}
          onClose={() => {
            setSelectedMistri(null);
            setOpenInBookingMode(false);
          }}
          onRequireLogin={() => {
            setSelectedMistri(null);
            setOpenInBookingMode(false);
            setShowLogin(true);
          }}
          onBookingSuccess={() => {
            setSelectedMistri(null);
            setOpenInBookingMode(false);
            setActiveTab('bookings');
          }}
        />
      )}

      {/* Login Modal */}
      <LoginModal
        visible={showLogin}
        onClose={() => setShowLogin(false)}
        onOpenRegister={() => {
          setShowLogin(false);
          setShowRegister(true);
        }}
        onOpenForgotPassword={() => {
          setShowLogin(false);
          setShowForgotPassword(true);
        }}
      />

      {/* Register Modal */}
      <RegisterModal
        visible={showRegister}
        onClose={() => setShowRegister(false)}
        onOpenLogin={() => {
          setShowRegister(false);
          setShowLogin(true);
        }}
      />

      {/* Forgot Password OTP Modal */}
      <ForgotPasswordModal
        visible={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onOpenLogin={() => {
          setShowForgotPassword(false);
          setShowLogin(true);
        }}
      />

      {/* In-App APK Force Update Dialog Modal */}
      {updateInfo && (
        <Modal 
          visible={true} 
          transparent 
          animationType="fade" 
          onRequestClose={() => {
            // If forceUpdate is true, prevent dismissing via Android hardware back button
            if (!updateInfo.forceUpdate) setUpdateInfo(null);
          }}
        >
          <View style={styles.updateModalOverlay}>
            <View style={styles.updateModalCard}>
              <View style={[styles.updateIconBadge, updateInfo.forceUpdate && styles.updateIconBadgeForced]}>
                <Text style={{ fontSize: 26 }}>{updateInfo.forceUpdate ? '🚨' : '🚀'}</Text>
              </View>
              <Text style={styles.updateTitle}>
                {updateInfo.forceUpdate ? 'জরুরি আপডেট আবশ্যক!' : 'নতুন আপডেট উপলব্ধ!'}
              </Text>
              <View style={styles.updateVersionBadge}>
                <Text style={styles.updateVersionBadgeText}>
                  বর্তমান: v{CURRENT_APP_VERSION} ➔ নতুন: v{updateInfo.latestVersion}
                </Text>
              </View>
              <Text style={styles.updateNotes}>
                {updateInfo.releaseNotes || 'Mistri Q-তে নতুন ও দ্রুতগতির ফিচার যোগ করা হয়েছে। নির্বিঘ্ন সেবার জন্য এখনই আপডেট করুন।'}
              </Text>

              <TouchableOpacity
                style={styles.updateDownloadBtn}
                onPress={() => {
                  const targetUrl = updateInfo.apkUrl || 'https://mistriq-ten.vercel.app/';
                  Linking.openURL(targetUrl).catch(() => {
                    Alert.alert('ডাউনলোড লিংক', targetUrl);
                  });
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.updateDownloadBtnText}>📲 নতুন ভার্সন ডাউনলোড ও ইনস্টল</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.landingPageLinkBtn}
                onPress={() => {
                  Linking.openURL('https://mistriq-ten.vercel.app/').catch(() => {});
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.landingPageLinkText}>🌐 mistriq-ten.vercel.app এ যান</Text>
              </TouchableOpacity>

              {!updateInfo.forceUpdate && (
                <TouchableOpacity
                  style={styles.updateDismissBtn}
                  onPress={() => setUpdateInfo(null)}
                >
                  <Text style={styles.updateDismissBtnText}>পরে করব</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  screenContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 50,
  },
  splashContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  splashImage: {
    width: 280,
    height: 280,
  },
  splashFooter: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  splashTagline: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A5C36',
    letterSpacing: 0.2,
  },
  splashVersion: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4,
  },
  /* IN-APP APK UPDATE DIALOG STYLES */
  updateModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  updateModalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  updateIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  updateIconBadgeForced: {
    backgroundColor: '#fee2e2',
  },
  updateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  updateVersionBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 6,
  },
  updateVersionBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  updateNotes: {
    fontSize: 12.5,
    color: '#475569',
    textAlign: 'center',
    marginVertical: 14,
    lineHeight: 18,
  },
  updateDownloadBtn: {
    width: '100%',
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  updateDownloadBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  landingPageLinkBtn: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  landingPageLinkText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#0A5C36',
    textDecorationLine: 'underline',
  },
  updateDismissBtn: {
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  updateDismissBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
  },
});
