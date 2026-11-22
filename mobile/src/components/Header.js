import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Platform, Image } from 'react-native';
import MistriLogo from './MistriLogo';
import AppIcon from './AppIcon';
import { THEME } from '../config';

export default function Header({ user, onOpenLogin, onOpenProfile }) {
  return (
    <View style={styles.headerContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <View style={styles.topRow}>
        {/* Brand Logo - 100% SVG Vector Native (Never blank, never fails) */}
        <MistriLogo size={36} />

        {/* Right Action: Clean Login Button or User Profile Badge */}
        <View style={styles.rightGroup}>
          {user ? (
            <TouchableOpacity
              style={styles.userProfilePill}
              onPress={onOpenProfile}
              activeOpacity={0.8}
            >
              <View style={styles.avatarCircle}>
                {user.avatar ? (
                  <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarLetter}>
                    {(user.name || 'U').charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <Text style={styles.userNameText} numberOfLines={1}>
                {user.name?.split(' ')[0] || 'প্রোফাইল'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.loginPill}
              onPress={onOpenLogin}
              activeOpacity={0.85}
            >
              <AppIcon name="log-in" size={15} color="#ffffff" />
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
    elevation: 3,
    shadowColor: '#0A5C36',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loginPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  loginPillText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  userProfilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    gap: 6,
    maxWidth: 140,
  },
  avatarCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLetter: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  userNameText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.primary,
    maxWidth: 90,
  },
});
