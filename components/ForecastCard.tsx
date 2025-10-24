import { View, Text, StyleSheet, Image } from "react-native";
import { Colors } from '@/constants/theme'; // Impor Colors

interface ForecastCardProps {
  date: string; // Sekarang hanya hari (Sen, Sel, dst.)
  temp: number;
  icon: string;
  // desc tidak digunakan lagi
}

export default function ForecastCard({
  date,
  temp,
  icon,
}: ForecastCardProps) {
  const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  const themeColors = Colors.light; // Gunakan tema light

  return (
    <View style={styles.card}>
      <Text style={[styles.temp, { color: themeColors.textPrimary }]}>
        {Math.round(temp)}°
      </Text>
      <Image source={{ uri: iconUrl }} style={styles.icon} />
      <Text style={[styles.date, { color: themeColors.textSecondary }]}>
        {date}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.cardBackground, // Background semi-transparan
    paddingVertical: 15,
    paddingHorizontal: 18, // Padding horizontal sedikit lebih lebar
    borderRadius: 30, // Buat lebih rounded (seperti pil)
    alignItems: "center",
    marginRight: 10, // Margin antar kartu
    minWidth: 70, // Lebar minimum
  },
   temp: {
    fontSize: 18,
    fontWeight: "600", // Font lebih tebal
    marginBottom: 5, // Jarak ke ikon
  },
  icon: {
    width: 45, // Ukuran ikon
    height: 45,
    marginVertical: 5, // Jarak atas bawah ikon
  },
   date: {
    fontSize: 14,
    fontWeight: "500", // Font medium
    marginTop: 5, // Jarak dari ikon
  },
});