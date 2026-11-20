import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { THEME } from '../config';

export default function MistriLogo({ size = 36, showTagline = true }) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/logo.png')}
        style={[styles.logoImage, { width: size, height: size, borderRadius: size * 0.22 }]}
        resizeMode="contain"
      />
      <View>
        <View style={styles.titleRow}>
          <Text style={styles.brandTitle}>Mistri</Text>
          <Text style={styles.brandHighlight}>_Q</Text>
        </View>
        {showTagline && (
          <Text style={styles.brandTagline}>সারাদেশে কোয়ালিটি কারিগর</Text>
        )}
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
  logoImage: {
    backgroundColor: '#ffffff',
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
    fontWeight: '700',
    color: '#047857',
    marginTop: -2,
  },
});
