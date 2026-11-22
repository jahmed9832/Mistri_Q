import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { THEME } from '../config';

export default function MistriLogo({ size = 38, showTagline = true }) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/emblem.png')}
        style={[styles.logoImage, { width: size, height: size }]}
        resizeMode="contain"
      />
      <View style={styles.textCol}>
        <View style={styles.titleRow}>
          <Text style={styles.brandTitle}>Mistri</Text>
          <Text style={styles.brandHighlight}> Q</Text>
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
    gap: 9,
  },
  logoImage: {
    borderRadius: 8,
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
    color: '#0f172a',
    letterSpacing: -0.4,
  },
  brandHighlight: {
    fontSize: 21,
    fontWeight: '900',
    color: THEME.primary,
    letterSpacing: -0.4,
  },
  brandTagline: {
    fontSize: 9.5,
    fontWeight: '700',
    color: THEME.primary,
    marginTop: -2,
    letterSpacing: 0.1,
  },
});
