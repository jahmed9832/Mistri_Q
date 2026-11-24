import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppIcon from '../components/AppIcon';
import { THEME } from '../config';

export default function AuthGateScreen({
  onOpenLogin,
  onOpenRegister,
  onExploreGuest,
}) {
  return (
    <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Brand Hero */}
        <View style={styles.brandHero}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.brandTitle}>Mistri Q</Text>
          <Text style={styles.brandTagline}>কোয়ালিটি কারিগর ও নির্ভরযোগ্য সেবা</Text>
        </View>

        {/* Minimalist Welcome Card */}
        <View style={styles.authCard}>
          <Text style={styles.cardTitle}>লগইন করে এগিয়ে চলুন</Text>
          <Text style={styles.cardSub}>
            অভিজ্ঞ কারিগর খোঁজা ও সরাসরি নিশ্চিত বুকিং সুবিধা উপভোগ করুন
          </Text>

          {/* Value Badges */}
          <View style={styles.badgeRow}>
            <View style={styles.badgePill}>
              <AppIcon name="shield-checkmark" size={13} color="#059669" />
              <Text style={styles.badgeText}>যাচাইকৃত কারিগর</Text>
            </View>
            <View style={styles.badgePill}>
              <AppIcon name="flash" size={13} color="#059669" />
              <Text style={styles.badgeText}>সরাসরি বুকিং</Text>
            </View>
          </View>

          {/* Primary Action: Login */}
          <TouchableOpacity
            style={styles.primaryLoginBtn}
            onPress={onOpenLogin}
            activeOpacity={0.85}
          >
            <AppIcon name="log-in" size={18} color="#ffffff" />
            <Text style={styles.primaryLoginText}>লগইন করুন</Text>
          </TouchableOpacity>

          {/* Secondary Action: Register */}
          <TouchableOpacity
            style={styles.secondaryRegisterBtn}
            onPress={onOpenRegister}
            activeOpacity={0.85}
          >
            <AppIcon name="person-add" size={17} color={THEME.primaryDark} />
            <Text style={styles.secondaryRegisterText}>নতুন অ্যাকাউন্ট খুলুন</Text>
          </TouchableOpacity>

          {/* Guest Exploration */}
          {onExploreGuest && (
            <TouchableOpacity
              style={styles.guestLinkBtn}
              onPress={onExploreGuest}
              activeOpacity={0.7}
            >
              <Text style={styles.guestLinkText}>লগইন ছাড়া অ্যাপ ঘুরে দেখুন →</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Minimal Trust Footer */}
        <View style={styles.footerNote}>
          <AppIcon name="lock-closed" size={12} color="#94a3b8" />
          <Text style={styles.footerNoteText}>
            ১০০% নিরাপদ ও সুরক্ষিত প্ল্যাটফর্ম
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 36,
    paddingBottom: 28,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 12,
  },
  logoImage: {
    width: 62,
    height: 62,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 13,
    fontWeight: '600',
    color: '#059669',
    marginTop: 4,
  },
  authCard: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  cardSub: {
    fontSize: 12.5,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 16,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 5,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#065f46',
  },
  primaryLoginBtn: {
    width: '100%',
    backgroundColor: THEME.primary,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryLoginText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  secondaryRegisterBtn: {
    width: '100%',
    backgroundColor: '#ffffff',
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    marginTop: 10,
  },
  secondaryRegisterText: {
    fontSize: 14,
    fontWeight: '800',
    color: THEME.primaryDark,
  },
  guestLinkBtn: {
    paddingVertical: 10,
    marginTop: 8,
  },
  guestLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748b',
    textDecorationLine: 'underline',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 22,
  },
  footerNoteText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
  },
});
