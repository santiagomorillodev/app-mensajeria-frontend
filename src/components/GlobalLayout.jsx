import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

const backgroundSvg = require('../../assets/background.png');

export default function GlobalLayout({ children }) {
  return (
    <View style={styles.container}>
      <Image
        source={backgroundSvg}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        blurRadius={100}
      />

      <View style={styles.overlay}>{children}</View>

      <LinearGradient
        colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.18)', 'transparent']}
        style={styles.topShadow}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001220',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
});
