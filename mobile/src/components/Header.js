import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Platform, Image } from 'react-native';
import MistriLogo from './MistriLogo';
import AppIcon from './AppIcon';
import { THEME } from '../config';

export default function Header({
  user,
  currentArea,
  onSelectArea,
  onOpenLogin,
  onOpenBookings,
  notificationsEnabled = true,
  onPressNotifications,
}) {
  return (
    <View style={styles.headerContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <View style={styles.topRow}>
        {/* Brand Logo - 100% SVG Vector Native (Never blank, never fails) */}
        <MistriLogo size={34} />

        {/* Right Actions: Location Pill + Notification Toggle + Login (if guest) */}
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

          {/* Quick Notification Settings Bell (Always accessible to toggle On/Off) */}
          <TouchableOpacity
            style={styles.bellBtn}
            onPress={onPressNotifications}
            activeOpacity={0.75}
          >
            <AppIcon
              name={notificationsEnabled ? 'bell' : 'notifications-off-outline'}
              size={17}
              color={notificationsEnabled ? '#1e293b' : '#94a3b8'}
            />
            {notificationsEnabled ? (
              <View style={styles.bellBadge} />
            ) : null}
          </TouchableOpacity>

          {/* If Guest: Login Button */}
          {!user && (
            <TouchableOpacity
              style={styles.loginPill}
              onPress={onOpenLogin}
              activeOpacity={0.85}
            >
              <AppIcon name="log-in" size={13} color="#ffffff" />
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
    paddingTop: Platform.OS === 'android' ? 8 : 12,
    paddingBottom: 10,
    paddingHorizontal: 14,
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
    width: '100%',
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 2,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 3,
    maxWidth: 115,
  },
  locationPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1e293b',
    maxWidth: 72,
  },
  bellBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: THEME.primary,
  },
  loginPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
    gap: 4,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  loginPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});
