import React from 'react';
import { StyleSheet, View, SafeAreaView, Platform, StatusBar, Text as RNText } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ExternalLink } from '@/components/external-link';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';

export default function AboutScreen() {
  const themeColors = Colors.light;

  return (
    <LinearGradient
        colors={[themeColors.gradientStart, themeColors.gradientEnd]}
        style={styles.gradientContainer}
     >
        <SafeAreaView style={styles.safeArea}>
           <StatusBar barStyle="light-content" />
           <View style={styles.container}>
              <ThemedText type="title" style={styles.title}>Tentang WeatherApp</ThemedText>
              <ThemedText style={styles.paragraph}>
                Aplikasi ini dibuat untuk menampilkan informasi cuaca saat ini dan prakiraan 5 hari ke depan berdasarkan lokasi atau pencarian kota.
              </ThemedText>
              <ThemedText style={styles.paragraph}>
                Dibangun menggunakan React Native dan Expo Router. Data cuaca disediakan oleh OpenWeatherMap.
              </ThemedText>
              <ThemedText style={styles.sectionTitle}>Fitur:</ThemedText>
              <ThemedText style={styles.listItem}>• Pencarian cuaca berdasarkan nama kota.</ThemedText>
              <ThemedText style={styles.listItem}>• Pencarian cuaca berdasarkan lokasi saat ini (memerlukan izin lokasi).</ThemedText>
              <ThemedText style={styles.listItem}>• Tampilan cuaca saat ini (suhu, deskripsi, ikon).</ThemedText>
              <ThemedText style={styles.listItem}>• Prakiraan cuaca untuk 7 hari ke depan.</ThemedText>
              <ThemedText style={styles.listItem}>• Simpan lokasi favorit.</ThemedText>

              <ExternalLink href="https://openweathermap.org/api">
                <RNText style={styles.link}>Kunjungi OpenWeatherMap API</RNText>
              </ExternalLink>
            </View>
        </SafeAreaView>
     </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 20 + 20 : 20,
  },
  title: {
    color: Colors.light.textPrimary,
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 28,
  },
  paragraph: {
    marginTop: 15,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.light.textSecondary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 25,
    marginBottom: 10,
    color: Colors.light.textPrimary,
  },
  listItem: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
    marginLeft: 10,
    color: Colors.light.textSecondary,
  },
  link: {
      marginTop: 30,
      fontSize: 16,
      color: '#ADD8E6',
      textDecorationLine: 'underline',
      textAlign: 'center',
  }
});