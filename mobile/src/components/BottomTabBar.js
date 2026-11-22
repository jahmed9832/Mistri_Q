import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AppIcon from './AppIcon';
import { THEME } from '../config';

export default function BottomTabBar({ activeTab, onSelectTab, isMistri }) {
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
    <View style={styles.tabContainer}>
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
    borderTopColor: '#f1f5f9',
    paddingVertical: 8,
    paddingBottom: 16,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 52,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    marginBottom: 2,
  },
  activeIconWrapper: {
    backgroundColor: '#dcfce7',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 1,
  },
  activeTabLabel: {
    color: THEME.primaryDark,
    fontWeight: '800',
  },
});
