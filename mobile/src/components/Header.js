import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Platform } from 'react-native';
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
      <StatusBar barStyle="light-content" backgroundColor="#142238" />

      <View style={styles.topRow}>
        {/* Brand Logo - Native High-Res Vector in Dark Theme */}
        <MistriLogo size={36} theme="dark" />

        {/* Right Actions: Location Pill + Notification Bell + Login */}
        <View style={styles.rightGroup}>
          {/* Frosted Location Pill */}
          <TouchableOpacity
            style={styles.locationPill}
            onPress={onSelectArea}
            activeOpacity={0.75}
          >
            <AppIcon name="location" size={13} color="#10B981" />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {currentArea || 'ঢাকা'}
            </Text>
            <AppIcon name="chevron-down" size={10} color="#94a3b8" />
          </TouchableOpacity>

          {/* Quick Notification Settings Bell (Shown when logged in) */}
          {user ? (
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={onPressNotifications}
              activeOpacity={0.75}
            >
              <AppIcon
                name={notificationsEnabled ? 'bell' : 'notifications-off-outline'}
                size={16}
                color={notificationsEnabled ? '#ffffff' : '#94a3b8'}
              />
              {notificationsEnabled ? (
                <View style={styles.bellBadge} />
              ) : null}
            </TouchableOpacity>
          ) : (
            /* If Guest / Visitor: Show Login Button */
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
    backgroundColor: '#142238', // Deep Navy Brand
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 6 : 14,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    zIndex: 5,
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
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 5.5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 3,
    maxWidth: 110,
  },
  locationPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#ffffff',
    maxWidth: 68,
  },
  bellBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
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
    backgroundColor: '#10B981',
  },
  loginPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary, // Forest Green
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 4,
  },
  loginPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});
