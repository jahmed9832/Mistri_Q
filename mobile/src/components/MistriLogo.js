import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MistriQMark from './MistriQMark';
import { THEME } from '../config';

export default function MistriLogo({ size = 36, showTagline = true, theme = 'light' }) {
  const isDark = theme === 'dark';

  return (
    <View style={styles.container}>
      <MistriQMark
        size={size}
        color={isDark ? '#10B981' : '#146336'}
        ringColor={isDark ? '#10B981' : '#146336'}
      />
      <View style={styles.textCol}>
        <View style={styles.titleRow}>
          <Text style={[styles.brandTitle, isDark && styles.brandTitleDark]}>Mistri</Text>
          <Text style={[styles.brandHighlight, isDark && styles.brandHighlightDark]}> Q</Text>
        </View>
        {showTagline && (
          <Text style={[styles.brandTagline, isDark && styles.brandTaglineDark]}>
            সারাদেশে কোয়ালিটি কারিগর
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  textCol: {
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#142238',
    letterSpacing: -0.4,
  },
  brandTitleDark: {
    color: '#ffffff',
  },
  brandHighlight: {
    fontSize: 21,
    fontWeight: '900',
    color: THEME.primary,
    letterSpacing: -0.4,
  },
  brandHighlightDark: {
    color: '#10B981',
  },
  brandTagline: {
    fontSize: 9.5,
    fontWeight: '700',
    color: THEME.primary,
    marginTop: -2,
    letterSpacing: 0.1,
  },
  brandTaglineDark: {
    color: '#94a3b8',
  },
});
