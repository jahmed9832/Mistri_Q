import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppIcon from '../components/AppIcon';
import MistriQMark from '../components/MistriQMark';
import { THEME } from '../config';

export default function AuthGateScreen({
  onOpenLogin,
  onOpenRegister,
  onExploreGuest,
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.safeContainer, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F7F6" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Brand Hero */}
        <View style={styles.brandHero}>
          <View style={styles.logoCircle}>
            <MistriQMark size={48} color="#146336" ringColor="#146336" />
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
              <AppIcon name="shield-checkmark" size={13} color="#146336" />
              <Text style={styles.badgeText}>যাচাইকৃত কারিগর</Text>
            </View>
            <View style={styles.badgePill}>
              <AppIcon name="flash" size={13} color="#146336" />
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
            <AppIcon name="person-add" size={17} color={THEME.primary} />
            <Text style={styles.secondaryRegisterText}>নতুন অ্যাকাউন্ট খুলুন</Text>
          </TouchableOpacity>

          {/* Guest Exploration (Modern Pill, No Underline) */}
          {onExploreGuest && (
            <TouchableOpacity
              style={styles.guestLinkBtn}
              onPress={onExploreGuest}
              activeOpacity={0.75}
            >
              <Text style={styles.guestLinkText}>লগইন ছাড়া অ্যাপ ঘুরে দেখুন →</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Minimal Trust Footer with Verified Shield */}
        <View style={styles.footerNote}>
          <AppIcon name="shield-checkmark" size={13} color="#146336" />
          <Text style={styles.footerNoteText}>
            ১০০% নিরাপদ ও সুরক্ষিত প্ল্যাটফর্ম
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#F4F7F6', // Soft Cool Grey Canvas
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 36,
    paddingBottom: Platform.OS === 'android' ? 52 : 28,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 20,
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
    shadowColor: '#146336',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#142238', // Deep Navy
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 13,
    fontWeight: '700',
    color: '#146336', // Forest Green
    marginTop: 3,
  },
  authCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18.5,
    fontWeight: '800',
    color: '#142238',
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
    backgroundColor: '#E8F5EE',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 5,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#146336',
  },
  primaryLoginBtn: {
    width: '100%',
    backgroundColor: THEME.primary, // Forest Green #146336
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: THEME.primary,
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
    borderColor: '#E5E7EB',
    marginTop: 10,
  },
  secondaryRegisterText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#146336',
  },
  guestLinkBtn: {
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F4F7F6',
  },
  guestLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#146336',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 22,
  },
  footerNoteText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },
});
