import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

export interface SavedLocationData {
    id: number;
    name: string;
    country: string;
    temp?: number;
    icon?: string;
    desc?: string;
}

interface WeatherCardProps {
  city: string;
  country?: string;
  temp: number;
  desc: string;
  icon: string;
  maxTemp?: number;
  minTemp?: number;
  weatherId?: number;
  isSaved: boolean;
  onSaveToggle: (locationData: SavedLocationData) => void;
}

export default function WeatherCard({
  city,
  country,
  temp,
  desc,
  icon,
  maxTemp,
  minTemp,
  weatherId,
  isSaved,
  onSaveToggle,
}: WeatherCardProps) {
  const iconUrl = `https://openweathermap.org/img/wn/${icon}@4x.png`;
  const themeColors = Colors.light;

  const handlePressSave = () => {
    if (weatherId) {
        const locationData: SavedLocationData = {
            id: weatherId,
            name: city,
            country: country || '',
            temp: temp,
            icon: icon,
            desc: desc,
        };
        onSaveToggle(locationData);
    } else {
        console.warn("Weather ID is missing, cannot save location.");
    }
  };


  return (
    <View style={styles.card}>
       {weatherId && (
        <TouchableOpacity style={styles.saveButton} onPress={handlePressSave}>
            <MaterialIcons
            name={isSaved ? "bookmark" : "bookmark-border"}
            size={30}
            color={isSaved ? themeColors.buttonPrimary : themeColors.textSecondary}
            />
        </TouchableOpacity>
       )}

      <Text style={[styles.location, { color: themeColors.textPrimary }]}>
        {city}{country ? `, ${country}` : ''}
      </Text>
      <Image source={{ uri: iconUrl }} style={styles.icon} resizeMode="contain" />
      <Text style={[styles.temp, { color: themeColors.textPrimary }]}>
        {Math.round(temp)}°
      </Text>
      <Text style={[styles.desc, { color: themeColors.textSecondary }]}>
        {desc}
      </Text>
      {(maxTemp !== undefined && minTemp !== undefined) && (
        <Text style={[styles.minMax, { color: themeColors.textSecondary }]}>
          Max: {Math.round(maxTemp)}° Min: {Math.round(minTemp)}°
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 20,
    position: 'relative',
  },
   saveButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 1,
    padding: 5,
  },
  location: {
    fontSize: 28,
    fontWeight: "500",
    marginBottom: 0,
    marginTop: 10,
    textAlign: 'center',
  },
  icon: {
    width: 150,
    height: 90,
    marginVertical: 5,
  },
  temp: {
    fontSize: 75,
    fontWeight: "200",
    marginTop: 0,
    lineHeight: 85,
  },
  desc: {
    fontSize: 18,
    textTransform: "capitalize",
    marginTop: 5,
    fontWeight: '400',
    textAlign: 'center',
  },
  minMax: {
    fontSize: 15,
    marginTop: 8,
    fontWeight: '400',
  }
});