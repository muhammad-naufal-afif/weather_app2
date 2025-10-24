import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Keyboard,
  Alert,
  StatusBar
} from "react-native";
import * as Location from "expo-location";
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';

import {
  getWeatherByCoords,
  getWeatherByCity,
  getForecastByCity,
  getForecastByCoords,
} from "../../utils/api";
import WeatherCard, { SavedLocationData } from "../../components/WeatherCard";
import ForecastCard from "../../components/ForecastCard";
import { Colors } from '@/constants/theme';

const SAVED_LOCATIONS_KEY = '@WeatherApp:savedLocations';

export default function HomeScreen() {
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const themeColors = Colors.light;
  const [savedLocations, setSavedLocations] = useState<SavedLocationData[]>([]);

  const loadSavedLocations = async () => {
    try {
      const storedLocations = await AsyncStorage.getItem(SAVED_LOCATIONS_KEY);
      if (storedLocations !== null) {
        setSavedLocations(JSON.parse(storedLocations));
      }
    } catch (e) {
      console.error("Failed to load saved locations.", e);
      Alert.alert("Error", "Gagal memuat lokasi tersimpan.");
    }
  };

  const saveLocationsToStorage = async (locations: SavedLocationData[]) => {
    try {
      await AsyncStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify(locations));
    } catch (e) {
      console.error("Failed to save locations.", e);
      Alert.alert("Error", "Gagal menyimpan lokasi.");
    }
  };

  useEffect(() => {
    loadSavedLocations();
  }, []);

   useFocusEffect(
     useCallback(() => {
       loadSavedLocations();
     }, [])
   );

  const handleSaveToggle = (locationData: SavedLocationData) => {
    setSavedLocations(prevLocations => {
      const isAlreadySaved = prevLocations.some(loc => loc.id === locationData.id);
      let updatedLocations;
      if (isAlreadySaved) {
        updatedLocations = prevLocations.filter(loc => loc.id !== locationData.id);
        Alert.alert("Dihapus", `${locationData.name} dihapus dari lokasi tersimpan.`);
      } else {
        updatedLocations = [...prevLocations, locationData];
         Alert.alert("Tersimpan", `${locationData.name} ditambahkan ke lokasi tersimpan.`);
      }
      saveLocationsToStorage(updatedLocations);
      return updatedLocations;
    });
  };

  const isCurrentLocationSaved = weather?.id ? savedLocations.some(loc => loc.id === weather.id) : false;

  const processForecastData = (list: any[]) => {
    const daily: any[] = [];
    const seenDates = new Set();
    const today = new Date().toLocaleDateString("id-ID", { day: '2-digit', month: 'short' });

    list.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString("id-ID", { weekday: 'short' });
        const fullDate = date.toLocaleDateString("id-ID", { day: '2-digit', month: 'short' });

        if (fullDate !== today && !seenDates.has(fullDate) && (date.getHours() === 12 || date.getHours() === 15)) {
            daily.push({
                date: day,
                temp: item.main.temp,
                icon: item.weather[0].icon,
                desc: item.weather[0].description,
            });
            seenDates.add(fullDate);
        }
    });

    return daily.slice(0, 7);
  };


  const fetchWeatherByLocation = async () => {
    Keyboard.dismiss();
    setErrorMsg(null);
    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Izin Lokasi Ditolak", "Mohon aktifkan izin lokasi di pengaturan perangkat Anda untuk menggunakan fitur ini.");
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const [weatherData, forecastData] = await Promise.all([
         getWeatherByCoords(latitude, longitude),
         getForecastByCoords(latitude, longitude)
      ]);

       if (weatherData.cod !== 200) {
           throw new Error(weatherData.message || "Gagal mendapatkan cuaca lokasi");
       }
       if (forecastData.cod !== "200") {
           throw new Error(forecastData.message || "Gagal mendapatkan prakiraan lokasi");
       }

      setWeather(weatherData);
      setForecast(processForecastData(forecastData.list));
    } catch (err: any) {
      setErrorMsg("Gagal memuat data cuaca untuk lokasi Anda.");
      Alert.alert("Error Lokasi", "Tidak dapat mengambil data cuaca. Pastikan GPS Anda aktif dan coba lagi.");
      console.error("Location Fetch Error:", err);
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByCity = async () => {
    if (!city.trim()) {
        Alert.alert("Input Kosong", "Silakan masukkan nama kota.");
        return;
    };
    Keyboard.dismiss();
    setErrorMsg(null);
    setLoading(true);
    try {

      const [weatherData, forecastData] = await Promise.all([
          getWeatherByCity(city),
          getForecastByCity(city)
      ]);

      if (weatherData.cod !== 200) {
        throw new Error(weatherData.message || "Kota tidak ditemukan");
      }
      if (forecastData.cod !== "200") {
         throw new Error(forecastData.message || "Gagal mengambil prakiraan");
      }

      setWeather(weatherData);
      setForecast(processForecastData(forecastData.list));
      setCity("");
    } catch (err: any) {
      setErrorMsg(`Kota "${city}" tidak ditemukan atau terjadi kesalahan.`);
      Alert.alert("Error Pencarian", err.message || `Tidak dapat menemukan cuaca untuk kota "${city}".`);
      console.error("City Fetch Error:", err);
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };


  return (
     <LinearGradient
        colors={[themeColors.gradientStart, themeColors.gradientEnd]}
        style={styles.gradientContainer}
     >
        <SafeAreaView style={styles.safeArea}>
          <StatusBar barStyle="light-content" />
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView
              style={styles.container}
              contentContainerStyle={styles.contentContainer}
              keyboardShouldPersistTaps="handled"
              >

              <View style={styles.searchContainer}>
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="search" size={22} color={themeColors.inputPlaceholder} style={styles.searchIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Cari Kota..."
                    placeholderTextColor={themeColors.inputPlaceholder}
                    value={city}
                    onChangeText={setCity}
                    onSubmitEditing={fetchWeatherByCity}
                    returnKeyType="search"
                  />
                </View>
                 <TouchableOpacity style={styles.locationButton} onPress={fetchWeatherByLocation}>
                     <MaterialIcons name="my-location" size={24} color={themeColors.textPrimary} />
                 </TouchableOpacity>
              </View>

              {loading && (
                <View style={styles.centerStatus}>
                  <ActivityIndicator size="large" color={themeColors.textPrimary} />
                  <Text style={styles.statusText}>Memuat...</Text>
                </View>
              )}

              {errorMsg && !loading && (
                  <View style={styles.centerStatus}>
                    <MaterialIcons name="error-outline" size={40} color="#FF6B6B" />
                    <Text style={[styles.statusText, styles.errorText]}>{errorMsg}</Text>
                  </View>
              )}

              {!loading && !errorMsg && weather && (
                 <WeatherCard
                    city={weather?.name}
                    country={weather?.sys?.country}
                    temp={weather?.main.temp}
                    desc={weather?.weather[0].description}
                    icon={weather?.weather[0].icon}
                    maxTemp={weather?.main.temp_max}
                    minTemp={weather?.main.temp_min}
                    weatherId={weather?.id}
                    isSaved={isCurrentLocationSaved}
                    onSaveToggle={handleSaveToggle}
                  />
              )}

               {!loading && !errorMsg && forecast.length > 0 && (
                <View style={styles.forecastContainer}>
                  <Text style={styles.forecastTitle}>Prakiraan 7 Hari</Text>
                  <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.forecastScroll}
                      >
                    {forecast.map((item, index) => (
                      <ForecastCard
                        key={index}
                        date={item.date}
                        temp={item.temp}
                        icon={item.icon}
                      />
                    ))}
                  </ScrollView>
                </View>
              )}

             {!weather && !loading && !errorMsg && (
                 <View style={styles.centerStatus}>
                    <MaterialIcons name="wb-cloudy" size={60} color={themeColors.textSecondary} />
                    <Text style={[styles.statusText, {marginTop: 15, fontSize: 16}]}>
                      Silakan cari kota atau gunakan lokasi Anda.
                    </Text>
                 </View>
             )}

            </ScrollView>
          </KeyboardAvoidingView>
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
     },
     contentContainer: {
         paddingHorizontal: 20,
         paddingBottom: 20,
         paddingTop: 10,
     },
     searchContainer: {
       flexDirection: 'row',
       alignItems: 'center',
       marginBottom: 20,
       marginTop: Platform.OS === 'android' ? 15 : 0,
     },
     inputWrapper: {
       flex: 1,
       flexDirection: 'row',
       alignItems: 'center',
       backgroundColor: Colors.light.inputBackground,
       borderRadius: 20,
       paddingHorizontal: 15,
       height: 45,
     },
     searchIcon: {
       marginRight: 8,
     },
     input: {
       flex: 1,
       fontSize: 16,
       color: Colors.light.textPrimary,
       height: '100%',
     },
     locationButton: {
         marginLeft: 10,
         padding: 10,
         backgroundColor: Colors.light.buttonSecondary,
         borderRadius: 25,
     },
     centerStatus: {
       flex: 1,
       alignItems: "center",
       justifyContent: 'center',
       marginTop: 50,
       paddingHorizontal: 20,
     },
     statusText: {
       marginTop: 12,
       fontSize: 18,
       color: Colors.light.textSecondary,
       textAlign: 'center',
     },
     errorText: {
       color: "#FF6B6B",
       fontWeight: '500',
     },
     forecastContainer: {
       marginTop: 30,
     },
     forecastTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: Colors.light.textPrimary,
        marginBottom: 15,
        marginLeft: 5,
     },
     forecastScroll: {
        paddingLeft: 5,
     }
   });