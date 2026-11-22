import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Platform, Image } from 'react-native';
import MistriLogo from './MistriLogo';
import AppIcon from './AppIcon';
import { THEME } from '../config';

export default function Header({
  user,
  currentArea,
  isDetectingLocation,
  onSelectArea,
  onOpenLogin,
  onOpenBookings,
}) {
  return (
    <View style={styles.headerContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <View style={styles.topRow}>
        {/* Brand Logo - 100% SVG Vector Native (Never blank, never fails) */}
        <MistriLogo size={34} />

        {/* Right Actions: Current Location Pill + Notification Bell or Login */}
        <View style={styles.rightGroup}>
          {/* Quick Location Pill in Header */}
          <TouchableOpacity
            style={styles.locationPill}
            onPress={onSelectArea}
            activeOpacity={0.75}
          >
            <AppIcon name="location" size={13} color={THEME.primary} />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {currentArea || 'ঢাকা'}
            </Text>
            <AppIcon name="chevron-down" size={10} color="#64748b" />
          </TouchableOpacity>

          {/* Right Action: Notification Bell (for logged in) or Login Button */}
          {user ? (
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={onOpenBookings}
              activeOpacity={0.75}
            >
              <AppIcon name="bell" size={18} color="#334155" />
              <View style={styles.bellBadge} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.loginPill}
              onPress={onOpenLogin}
              activeOpacity={0.85}
            >
              <AppIcon name="log-in" size={14} color="#ffffff" />
              <Text style={styles.loginPillText}>লগইন</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#ffffff',
    paddingTop: Platform.OS === 'android' ? 38 : 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#0A5C36',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
    maxWidth: 140,
  },
  locationPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1e293b',
    maxWidth: 90,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: THEME.primary,
  },
  loginPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  loginPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
