import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppIcon from '../components/AppIcon';
import MistriQMark from '../components/MistriQMark';
import { THEME } from '../config';

export default function AuthGateScreen({
  onOpenLogin,
  onOpenRegister,
  onExploreGuest,
}) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#142238" />

      {/* Top Deep Navy (#142238) Curved Hero Backdrop */}
      <View style={styles.curvedBackdrop}>
        <View style={styles.backdropInner}>
          <Text style={styles.backdropTag}>সারাদেশে বিশ্বস্ত কারিগর প্ল্যাটফর্ম</Text>
        </View>
      </View>

      <SafeAreaView style={styles.safeContainer} edges={['bottom', 'left', 'right']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Floating Brand Hero overlapping curved top */}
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
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7F6', // Soft Cool Grey Canvas
  },
  curvedBackdrop: {
    height: 140,
    backgroundColor: '#142238', // Deep Navy Brand Color
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 10,
  },
  backdropInner: {
    opacity: 0.85,
  },
  backdropTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  safeContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 0,
    paddingBottom: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandHero: {
    alignItems: 'center',
    marginTop: -42, // Floating 3D Overlap on Deep Navy header
    marginBottom: 20,
  },
  logoCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 10,
  },
  brandTitle: {
    fontSize: 27,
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
