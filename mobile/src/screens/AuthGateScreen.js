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
        {/* Brand Top Header */}
        <View style={styles.brandHero}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.brandTitle}>Mistri Q</Text>
          <View style={styles.taglineBadge}>
            <Text style={styles.taglineText}>সারাদেশে কোয়ালিটি কারিগর প্ল্যাটফর্ম</Text>
          </View>
        </View>

        {/* Main Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.cardHeaderIcon}>
            <AppIcon name="lock-closed" size={24} color={THEME.primary} />
          </View>
          <Text style={styles.cardHeading}>লগইন করে এগিয়ে চলুন</Text>
          <Text style={styles.cardSub}>
            সারাদেশের দক্ষ মিস্ত্রি, কাজের বোর্ড ও নির্ভরযোগ্য বুকিং সেবা ব্যবহারের জন্য আপনার অ্যাকাউন্টে প্রবেশ করুন।
          </Text>

          {/* Value Propositions */}
          <View style={styles.perksList}>
            <View style={styles.perkRow}>
              <View style={styles.perkDot}>
                <AppIcon name="shield-checkmark" size={14} color="#059669" />
              </View>
              <Text style={styles.perkText}>১০০% জাতীয় পরিচয়পত্র যাচাইকৃত নির্ভরযোগ্য কারিগর</Text>
            </View>

            <View style={styles.perkRow}>
              <View style={styles.perkDot}>
                <AppIcon name="call" size={14} color="#059669" />
              </View>
              <Text style={styles.perkText}>সরাসরি যোগাযোগ, কল ও দ্রুততম সময়ে নিশ্চিত বুকিং</Text>
            </View>

            <View style={styles.perkRow}>
              <View style={styles.perkDot}>
                <AppIcon name="receipt" size={14} color="#059669" />
              </View>
              <Text style={styles.perkText}>সারাদেশের স্বচ্ছ ও বাস্তবসম্মত গড় বাজারদর তালিকা</Text>
            </View>
          </View>

          {/* Action CTAs */}
          <TouchableOpacity
            style={styles.primaryLoginBtn}
            onPress={onOpenLogin}
            activeOpacity={0.85}
          >
            <AppIcon name="log-in" size={18} color="#ffffff" />
            <Text style={styles.primaryLoginText}>লগইন করুন</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryRegisterBtn}
            onPress={onOpenRegister}
            activeOpacity={0.85}
          >
            <AppIcon name="person-add" size={18} color={THEME.primaryDark} />
            <Text style={styles.secondaryRegisterText}>নতুন অ্যাকাউন্ট তৈরি করুন</Text>
          </TouchableOpacity>

          {/* Optional Guest Link */}
          {onExploreGuest && (
            <TouchableOpacity
              style={styles.guestLinkBtn}
              onPress={onExploreGuest}
              activeOpacity={0.7}
            >
              <Text style={styles.guestLinkText}>অতিথি হিসেবে ঘুরে দেখুন →</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Footer info */}
        <View style={styles.footerNote}>
          <AppIcon name="shield-outline" size={13} color="#94a3b8" />
          <Text style={styles.footerNoteText}>
            আপনার ব্যক্তিগত তথ্য Mistri Q প্ল্যাটফর্মে ১০০% নিরাপদ ও সুরক্ষিত
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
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
    marginBottom: 10,
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: 0.5,
  },
  taglineBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  taglineText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },
  welcomeCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 26,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
    alignItems: 'center',
  },
  cardHeaderIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  cardSub: {
    fontSize: 12.5,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 10,
  },
  perksList: {
    width: '100%',
    marginVertical: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
    gap: 10,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  perkDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  perkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    flex: 1,
  },
  primaryLoginBtn: {
    width: '100%',
    backgroundColor: THEME.primary,
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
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
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: THEME.primaryBorder,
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
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 12,
  },
  footerNoteText: {
    fontSize: 11,
    color: '#94a3b8',
    textAlign: 'center',
  },
});
