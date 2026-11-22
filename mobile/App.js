import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, StatusBar, Alert, Image, Text, ActivityIndicator, Animated } from 'react-native';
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

import { getCurrentCoordinates } from './src/services/locationService';
import { registerForPushNotificationsAsync } from './src/services/notificationService';
import { THEME } from './src/config';

function MainAppContent() {
  const { user, isMistri } = useAuth();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState('home');

  // Location & Area state
  const [currentArea, setCurrentArea] = useState('ঢাকা');
  const [userCoords, setUserCoords] = useState(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [showAreaModal, setShowAreaModal] = useState(false);

  // Selected Mistri for detail & booking
  const [selectedMistri, setSelectedMistri] = useState(null);

  // Auth Modals state
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Professional Launch Splash Screen state
  const [isSplashScreen, setIsSplashScreen] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Show splash branding with official logo for 1.8 seconds on launch
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        setIsSplashScreen(false);
        // Prompt login if user is not logged in after splash
        if (!user) {
          setShowLogin(true);
        }
      });
    }, 1800);
    return () => clearTimeout(timer);
  }, [user]);

  // Auto request location silently on launch
  useEffect(() => {
    handleDetectGPS();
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
      setCurrentArea(result.address || 'জিপিএস লোকেশন');
    }
  };

  const handleSelectArea = (area) => {
    setCurrentArea(area);
    setUserCoords(null);
    setShowAreaModal(false);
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
            onOpenMistriDetail={(mistri) => setSelectedMistri(mistri)}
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
          onClose={() => setSelectedMistri(null)}
          onRequireLogin={() => {
            setSelectedMistri(null);
            setShowLogin(true);
          }}
          onBookingSuccess={() => {
            setActiveTab('bookings');
          }}
        />
      )}

      {/* Login Modal */}
      <LoginModal
        visible={showLogin}
        onClose={() => setShowLogin(false)}
        onOpenRegister={() => setShowRegister(true)}
        onOpenForgotPassword={() => setShowForgotPassword(true)}
      />

      {/* Register Modal */}
      <RegisterModal
        visible={showRegister}
        onClose={() => setShowRegister(false)}
        onOpenLogin={() => setShowLogin(true)}
      />

      {/* Forgot Password OTP Modal */}
      <ForgotPasswordModal
        visible={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onOpenLogin={() => setShowLogin(true)}
      />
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
});
