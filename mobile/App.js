import React, { useState, useEffect } from 'react';
import { View, StyleSheet, StatusBar, Alert } from 'react-native';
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
        onOpenProfile={() => setActiveTab('profile')}
      />

      {/* Screen Views */}
      <View style={styles.screenContainer}>
        {activeTab === 'home' && (
          <HomeScreen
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
});
