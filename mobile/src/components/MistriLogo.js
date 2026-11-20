import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { THEME } from '../config';

export default function MistriLogo({ size = 34 }) {
  return (
    <View style={styles.container}>
      {/* Brand Icon SVG matching Mistri_Q Website Logo */}
      <View style={[styles.badge, { width: size, height: size, borderRadius: size * 0.3 }]}>
        <Svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="none">
          {/* Circle base */}
          <Path
            d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Accent dot */}
          <Circle cx="12" cy="12" r="3.5" fill="#10B981" />
          {/* Stylized tool spark */}
          <Path
            d="M18 6L21 3"
            stroke="#10B981"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Inner arc */}
          <Path
            d="M12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.8"
          />
        </Svg>
      </View>

      {/* Typography */}
      <View>
        <View style={styles.titleRow}>
          <Text style={styles.brandTitle}>Mistri</Text>
          <Text style={styles.brandHighlight}>_Q</Text>
        </View>
        <Text style={styles.brandTagline}>কোয়ালিটি কারিগর প্ল্যাটফর্ম</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: THEME.primary,
    letterSpacing: -0.4,
  },
  brandHighlight: {
    fontSize: 21,
    fontWeight: '900',
    color: THEME.accent,
  },
  brandTagline: {
    fontSize: 9.5,
    fontWeight: '600',
    color: THEME.textMuted,
    marginTop: -2,
  },
});
