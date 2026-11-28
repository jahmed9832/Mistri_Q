import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  Alert,
  Image,
  Text,
  ActivityIndicator,
  Animated,
  TouchableOpacity,
  Modal,
  Linking,
  Switch,
  Platform,
  BackHandler,
  ToastAndroid,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import Header from './src/components/Header';
import BottomTabBar from './src/components/BottomTabBar';
import AreaSelectorModal from './src/components/AreaSelectorModal';
import AppIcon from './src/components/AppIcon';
import ErrorBoundary from './src/components/ErrorBoundary';

// Global uncaught exception protection in Android release build
if (typeof global !== 'undefined' && global.ErrorUtils) {
  const originalHandler = global.ErrorUtils.getGlobalHandler && global.ErrorUtils.getGlobalHandler();
  global.ErrorUtils.setGlobalHandler((error, isFatal) => {
    console.warn('[Mistri_Q Caught Global Error]:', error?.message || error);
    if (originalHandler) {
      try {
        originalHandler(error, false); // force non-fatal so Android OS doesn't kill the app
      } catch (e) {}
    }
  });
}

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
  getPersistedArea,
  savePersistedArea,
  getCoordinatesForArea,
} from './src/services/locationService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  registerForPushNotificationsAsync,
  getNotificationSettings,
  setNotificationSettings,
  hasShownNotificationPrompt,
  markNotificationPromptShown,
  triggerLocalNotificationAsync,
} from './src/services/notificationService';
import { apiRequest } from './src/services/api';
import { THEME } from './src/config';

const CURRENT_APP_VERSION = '1.0.2';

function MainAppContent() {
  const insets = useSafeAreaInsets();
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

  // Push Notification Permission & Settings state
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showNotifPromptModal, setShowNotifPromptModal] = useState(false);
  const [showNotifSettingsModal, setShowNotifSettingsModal] = useState(false);

  // Professional Launch Splash Screen state
  const [isSplashScreen, setIsSplashScreen] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Restore saved area on startup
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

        // Initialize Notification state & prompt check
        const enabled = await getNotificationSettings();
        setNotificationsEnabled(enabled);

        const hasPrompted = await hasShownNotificationPrompt();
        if (!hasPrompted) {
          setTimeout(() => {
            setShowNotifPromptModal(true);
          }, 2400);
        }
      } catch (e) {
        // silent
      }
    }
    initSavedData();
  }, []);

  const handleDismissNotifPrompt = async () => {
    setShowNotifPromptModal(false);
    await markNotificationPromptShown();
  };

  const handleAcceptNotifPrompt = async () => {
    setShowNotifPromptModal(false);
    await markNotificationPromptShown();
    await setNotificationSettings(true);
    setNotificationsEnabled(true);
    await registerForPushNotificationsAsync();
    triggerLocalNotificationAsync(
      '🔔 নোটিফিকেশন চালু হয়েছে',
      'Mistri_Q-এর সকল কাজের আপডেট ও তথ্য সরাসরি আপনার ফোনে পেয়ে যাবেন।'
    ).catch(() => {});
  };

  const handleToggleNotificationSetting = async (val) => {
    setNotificationsEnabled(val);
    await setNotificationSettings(val);
  };

  // When user logs in or switches account, always direct to 'home' tab
  const prevUserRef = useRef(null);
  useEffect(() => {
    if (user && user._id !== prevUserRef.current?._id) {
      setActiveTab('home');
      setIsGuestMode(false);
    }
    prevUserRef.current = user;
  }, [user]);

  // Check for app update silently on launch
  useEffect(() => {
    checkAppUpdate();
  }, []);

  const checkAppUpdate = async () => {
    try {
      const data = await apiRequest('/api/app-version');
      if (data && data.latestVersion && data.latestVersion !== CURRENT_APP_VERSION) {
        // If not a forced update, check if user already dismissed or updated this version
        if (!data.forceUpdate) {
          const dismissedVersion = await AsyncStorage.getItem('@mistriq_dismissed_update_version');
          if (dismissedVersion === String(data.latestVersion)) {
            return; // Don't show again until a newer version comes out!
          }
        }
        setUpdateInfo(data);
      }
    } catch (e) {
      // silent
    }
  };

  useEffect(() => {
    // Show splash branding with official logo for ~1.6s on launch
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        setIsSplashScreen(false);
      });
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  // Register push notifications & setup Android notification channels on app startup
  useEffect(() => {
    registerForPushNotificationsAsync().catch(() => {});
  }, [user]);

  // Live in-app real-time notification tracker (alerts user when admin confirms booking or status changes)
  const prevBookingsRef = useRef({});
  const isFirstPollRef = useRef(true);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    const checkUpdates = async () => {
      try {
        const hires = await apiRequest('/api/hires/my-hires');
        if (Array.isArray(hires) && isMounted) {
          hires.forEach((hire) => {
            const hireId = hire._id;
            const currentStatus = hire.status;
            const prevStatus = prevBookingsRef.current[hireId];

            if (!isFirstPollRef.current && prevStatus && prevStatus !== currentStatus) {
              if (currentStatus === 'confirmed') {
                triggerLocalNotificationAsync(
                  'Mistri_Q: আপনার বুকিং নিশ্চিত হয়েছে! ✅',
                  `অ্যাডমিন মধ্যস্থতায় ${hire.mistriName || 'কারিগর'}-এর বুকিং নিশ্চিত করা হয়েছে।`
                ).catch(() => {});
              } else if (currentStatus === 'in_progress') {
                triggerLocalNotificationAsync(
                  'Mistri_Q: কাজ চলমান 🔨',
                  'আপনার বুকিংয়ের কাজটি বর্তমানে চলমান রয়েছে।'
                ).catch(() => {});
              } else if (currentStatus === 'completed') {
                triggerLocalNotificationAsync(
                  'Mistri_Q: কাজ সম্পন্ন হয়েছে! 🎉',
                  'আপনার সার্ভিসটি সম্পন্ন হয়েছে। অ্যাপে গিয়ে আপনার মূল্যবান রেটিং দিন।'
                ).catch(() => {});
              } else if (currentStatus === 'rejected') {
                triggerLocalNotificationAsync(
                  'Mistri_Q: বুকিং আপডেট ⚠️',
                  'দুঃখিত, এই সময়ে কোনো কারিগর উপলব্ধ না থাকায় বুকিংটি নিশ্চিত করা সম্ভব হয়নি।'
                ).catch(() => {});
              }
            }
            prevBookingsRef.current[hireId] = currentStatus;
          });
          isFirstPollRef.current = false;
        }
      } catch (e) {
        // silent background poll
      }
    };

    checkUpdates();
    const interval = setInterval(checkUpdates, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user]);

  // Android Hardware Back Button Handling:
  // - Double-tap within 2s on Home tab exits app
  // - On other tabs, navigates back to Home tab
  // - Closes any open modal first
  const lastBackPressRef = useRef(0);
  useEffect(() => {
    const onBackPress = () => {
      // 1. Close any open modal
      if (showAreaModal) { setShowAreaModal(false); return true; }
      if (selectedMistri) { setSelectedMistri(null); setOpenInBookingMode(false); return true; }
      if (showLogin) { setShowLogin(false); return true; }
      if (showRegister) { setShowRegister(false); return true; }
      if (showForgotPassword) { setShowForgotPassword(false); return true; }
      if (showNotifSettingsModal) { setShowNotifSettingsModal(false); return true; }
      if (showNotifPromptModal) { setShowNotifPromptModal(false); return true; }

      // 2. If on another tab, navigate back to home tab
      if (activeTab !== 'home') {
        setActiveTab('home');
        return true;
      }

      // 3. If on home tab: double-click to exit
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        BackHandler.exitApp();
        return true;
      }

      lastBackPressRef.current = now;
      if (Platform.OS === 'android') {
        ToastAndroid.show('অ্যাপ থেকে বের হতে আবার ব্যাক প্রেস করুন', ToastAndroid.SHORT);
      }
      return true;
    };

    const backSub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backSub.remove();
  }, [
    activeTab,
    showAreaModal,
    selectedMistri,
    showLogin,
    showRegister,
    showForgotPassword,
    showNotifSettingsModal,
    showNotifPromptModal,
  ]);

  const handleSelectArea = (area, coords) => {
    setShowAreaModal(false);
    setCurrentArea(area);
    const targetCoords = coords || getCoordinatesForArea(area);
    if (targetCoords) {
      setUserCoords(targetCoords);
    }
    savePersistedArea(area, targetCoords).catch(() => {});
  };

  // 1. Full-screen Launch Splash Branding (stays active until session is loaded from AsyncStorage)
  if (isSplashScreen || loading) {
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

  // 2. Auth Gate Landing Screen: Check if user needs to be shown AuthGateScreen
  const isAuthGate = !user && !isGuestMode;

  return (
    <View
      style={[styles.safeContainer, { backgroundColor: isAuthGate ? '#ffffff' : '#142238' }]}
    >
      <StatusBar
        barStyle={isAuthGate ? 'dark-content' : 'light-content'}
        backgroundColor={isAuthGate ? '#ffffff' : '#142238'}
      />

      {isAuthGate ? (
        <AuthGateScreen
          onOpenLogin={() => setShowLogin(true)}
          onOpenRegister={() => setShowRegister(true)}
          onExploreGuest={() => setIsGuestMode(true)}
        />
      ) : (
        <>
          {/* Website-Style Brand Header */}
          <Header
            currentArea={currentArea}
            user={user}
            onSelectArea={() => setShowAreaModal(true)}
            onOpenLogin={() => setShowLogin(true)}
            onOpenBookings={() => setActiveTab('bookings')}
            notificationsEnabled={notificationsEnabled}
            onPressNotifications={() => setShowNotifSettingsModal(true)}
          />

      {/* Screen Views - Persistent tabs preserve search results, scroll state, and give 0ms instant tab switching */}
      <View style={styles.screenContainer}>
        <View style={[{ flex: 1 }, activeTab !== 'home' && { display: 'none' }]}>
          <ErrorBoundary>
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
              onOpenJobBoard={() => setActiveTab('jobs')}
            />
          </ErrorBoundary>
        </View>

        <View style={[{ flex: 1 }, activeTab !== 'jobs' && { display: 'none' }]}>
          <JobBoardScreen
            currentUser={user}
            currentArea={currentArea}
            onSelectAreaModal={() => setShowAreaModal(true)}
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
            onRequireLogin={() => setShowLogin(true)}
          />
        </View>

        <View style={[{ flex: 1 }, activeTab !== 'bookings' && { display: 'none' }]}>
          <MyBookingsScreen
            currentUser={user}
            onRequireLogin={() => setShowLogin(true)}
          />
        </View>

        <View style={[{ flex: 1 }, activeTab !== 'profile' && { display: 'none' }]}>
          <ProfileScreen
            onRequireLogin={() => setShowLogin(true)}
            onLogoutSuccess={() => {
              setIsGuestMode(false);
              setCurrentArea('ঢাকা');
              setUserCoords(null);
              setActiveTab('home');
            }}
          />
        </View>
      </View>

      {/* Bottom Tab Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMistri={isMistri}
      />
    </>
  )}

      {/* Area Selector Modal */}
      <AreaSelectorModal
        visible={showAreaModal}
        selectedArea={currentArea}
        onClose={() => setShowAreaModal(false)}
        onSelectArea={handleSelectArea}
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
        onLoginSuccess={() => {
          setShowLogin(false);
          setActiveTab('home');
          setIsGuestMode(false);
        }}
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
        onRegisterSuccess={() => {
          setShowRegister(false);
          setActiveTab('home');
          setIsGuestMode(false);
        }}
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
                onPress={async () => {
                  const targetUrl = updateInfo.apkUrl || 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk';
                  await AsyncStorage.setItem('@mistriq_dismissed_update_version', String(updateInfo.latestVersion)).catch(() => {});
                  setUpdateInfo(null);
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
                  onPress={async () => {
                    await AsyncStorage.setItem('@mistriq_dismissed_update_version', String(updateInfo.latestVersion)).catch(() => {});
                    setUpdateInfo(null);
                  }}
                >
                  <Text style={styles.updateDismissBtnText}>পরে করব</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Modal>
      )}

      {/* 1. In-App Notification Permission Dialog Modal (Shown on Launch) */}
      <Modal
        visible={showNotifPromptModal}
        transparent
        animationType="fade"
        onRequestClose={handleDismissNotifPrompt}
      >
        <View style={styles.updateModalOverlay}>
          <View style={styles.notifPromptCard}>
            <View style={styles.notifBrandHeader}>
              <Image 
                source={require('./assets/logo.png')} 
                style={styles.notifBrandLogo} 
                resizeMode="contain" 
              />
              <View style={styles.notifBellBadge}>
                <AppIcon name="notifications" size={14} color="#ffffff" />
              </View>
            </View>
            <Text style={styles.notifPromptTitle}>Mistri_Q পুশ নোটিফিকেশন চালু করুন</Text>
            <Text style={styles.notifPromptDesc}>
              নতুন কাজের অর্ডার, কারিগরের আবেদন ও বুকিং সংক্রান্ত জরুরি আপডেট দ্রুত পেতে নোটিফিকেশন চালু রাখুন।
            </Text>

            <TouchableOpacity
              style={styles.notifAcceptBtn}
              onPress={handleAcceptNotifPrompt}
              activeOpacity={0.85}
            >
              <AppIcon name="checkmark-circle" size={16} color="#ffffff" />
              <Text style={styles.notifAcceptBtnText}>চালু করুন (অনুমতি দিন)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.notifDismissBtn}
              onPress={handleDismissNotifPrompt}
              activeOpacity={0.7}
            >
              <Text style={styles.notifDismissBtnText}>পরে করব</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 2. Top Header Notification Settings Quick Sheet / Modal */}
      <Modal
        visible={showNotifSettingsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNotifSettingsModal(false)}
      >
        <View style={styles.updateModalOverlay}>
          <TouchableOpacity
            style={{ flex: 1, width: '100%' }}
            activeOpacity={1}
            onPress={() => setShowNotifSettingsModal(false)}
          />
          <View style={[styles.notifSettingsCard, { paddingBottom: Math.max(insets.bottom + 16, 32) }]}>
            <View style={styles.notifSettingsHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={styles.notifSmallIcon}>
                  <AppIcon name="notifications" size={18} color="#059669" />
                </View>
                <Text style={styles.notifSettingsTitle}>নোটিফিকেশন সেটিংস</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowNotifSettingsModal(false)}
                style={styles.notifCloseBtn}
              >
                <AppIcon name="close" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.notifToggleRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.notifToggleTitle}>পুশ নোটিফিকেশন</Text>
                <Text style={styles.notifToggleSub}>
                  বুকিং নিশ্চিতকরণ ও নতুন কাজের জরুরি বার্তা
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotificationSetting}
                trackColor={{ false: '#cbd5e1', true: '#86efac' }}
                thumbColor={notificationsEnabled ? '#0A5C36' : '#f4f3f4'}
              />
            </View>

            <View style={[styles.notifStatusBanner, notificationsEnabled ? styles.notifStatusBannerOn : styles.notifStatusBannerOff]}>
              <AppIcon
                name={notificationsEnabled ? 'checkmark-circle' : 'information-circle'}
                size={14}
                color={notificationsEnabled ? '#059669' : '#64748b'}
              />
              <Text style={[styles.notifStatusBannerText, { color: notificationsEnabled ? '#065f46' : '#475569' }]}>
                {notificationsEnabled
                  ? 'নোটিফিকেশন সক্রিয়: ফোনে তাৎক্ষণিক বুকিং আপডেট পাবেন।'
                  : 'নোটিফিকেশন বন্ধ: ফোনে কোনো পুশ নোটিফিকেশন আসবে না।'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.notifSettingsDoneBtn}
              onPress={() => setShowNotifSettingsModal(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.notifSettingsDoneBtnText}>সম্পন্ন</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <MainAppContent />
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  screenContainer: {
    flex: 1,
    backgroundColor: '#F4F7F6',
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
  /* NOTIFICATION PROMPT MODAL STYLES */
  notifPromptCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  notifBrandHeader: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    paddingTop: 4,
  },
  notifBrandLogo: {
    width: 150,
    height: 48,
  },
  notifBellBadge: {
    position: 'absolute',
    top: -2,
    right: 28,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#ffffff',
    elevation: 3,
  },
  notifPromptIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ecfdf5',
    borderWidth: 2,
    borderColor: '#a7f3d0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  notifPromptTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },
  notifPromptDesc: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  notifAcceptBtn: {
    width: '100%',
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  notifAcceptBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  notifDismissBtn: {
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  notifDismissBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
  },
  /* NOTIFICATION SETTINGS SHEET STYLES */
  notifSettingsCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'android' ? 56 : 24,
    width: '100%',
  },
  notifSettingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  notifSmallIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifSettingsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  notifCloseBtn: {
    padding: 4,
  },
  notifToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  notifToggleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1e293b',
  },
  notifToggleSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  notifStatusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  notifStatusBannerOn: {
    backgroundColor: '#ecfdf5',
  },
  notifStatusBannerOff: {
    backgroundColor: '#f1f5f9',
  },
  notifStatusBannerText: {
    fontSize: 11.5,
    fontWeight: '600',
    flex: 1,
  },
  notifSettingsDoneBtn: {
    backgroundColor: THEME.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  notifSettingsDoneBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },
});
