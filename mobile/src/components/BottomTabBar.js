import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import AppIcon from './AppIcon';
import { THEME } from '../config';

export default function BottomTabBar({ activeTab, onSelectTab, isMistri }) {
  const insets = useContext(SafeAreaInsetsContext);
  // Ensure comfortable clearance above the Android system navigation bar (3-button or gesture bar)
  const bottomInset = Math.max(insets?.bottom || 0, Platform.OS === 'android' ? 14 : 10);

  const tabs = isMistri
    ? [
        { key: 'home', label: 'হোম', icon: 'search' },
        { key: 'jobs', label: 'কাজ খুঁজুন', icon: 'briefcase' },
        { key: 'bookings', label: 'কাজের অর্ডার', icon: 'calendar' },
        { key: 'profile', label: 'প্রোফাইল', icon: 'person' },
      ]
    : [
        { key: 'home', label: 'মিস্ত্রি খুঁজুন', icon: 'search' },
        { key: 'jobs', label: 'কাজের বোর্ড', icon: 'briefcase' },
        { key: 'bookings', label: 'আমার বুকিং', icon: 'calendar' },
        { key: 'profile', label: 'প্রোফাইল', icon: 'person' },
      ];

  return (
    <View style={[styles.tabContainer, { paddingBottom: bottomInset + 4 }]}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tabItem}
            onPress={() => onSelectTab(tab.key)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrapper, isActive && styles.activeIconWrapper]}>
              <AppIcon
                name={tab.icon}
                size={20}
                color={isActive ? THEME.primary : '#94a3b8'}
              />
            </View>
            <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB', // 1px hairline divider
    paddingVertical: 8,
    paddingBottom: 16,
    elevation: 12,
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 48,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    marginBottom: 2,
  },
  activeIconWrapper: {
    backgroundColor: '#E8F5EE', // Soft Sage Green tint
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 1,
  },
  activeTabLabel: {
    color: THEME.primary, // Forest Green
    fontWeight: '800',
  },
});
