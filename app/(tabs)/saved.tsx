import React, { useState, useCallback } from 'react';
import { StyleSheet, View, SafeAreaView, Platform, StatusBar, FlatList, TouchableOpacity, Alert, ActivityIndicator, Text as RNText } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { getWeatherByCity } from '../../utils/api';
import { SavedLocationData } from '../../components/WeatherCard';

const SAVED_LOCATIONS_KEY = '@WeatherApp:savedLocations';

const SavedLocationItem = ({ item, onRemove, onRefresh }: { item: SavedLocationData; onRemove: (id: number) => void; onRefresh: (id: number) => Promise<void> }) => {
  const themeColors = Colors.light;
  const [loading, setLoading] = useState(false);

  const handleRefresh = async () => {
    setLoading(true);
    await onRefresh(item.id);
    setLoading(false);
  };

  return (
    <View style={styles.itemContainer}>
      <View style={styles.itemInfo}>
        <ThemedText style={styles.itemCity}>{item.name}, {item.country}</ThemedText>
        {item.temp !== undefined && (
            <ThemedText style={styles.itemTemp}>{Math.round(item.temp)}°C - {item.desc || ''}</ThemedText>
        )}
      </View>
      <View style={styles.itemActions}>
         <TouchableOpacity onPress={handleRefresh} style={styles.actionButton} disabled={loading}>
            {loading ? <ActivityIndicator size="small" color={themeColors.textSecondary} /> : <MaterialIcons name="refresh" size={24} color={themeColors.textSecondary} />}
          </TouchableOpacity>
        <TouchableOpacity onPress={() => onRemove(item.id)} style={styles.actionButton}>
          <MaterialIcons name="delete-outline" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>
    </View>
  );
};


export default function SavedScreen() {
  const themeColors = Colors.light;
  const [savedLocations, setSavedLocations] = useState<SavedLocationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadSavedLocations = async () => {
    setIsLoading(true);
    try {
      const storedLocations = await AsyncStorage.getItem(SAVED_LOCATIONS_KEY);
      if (storedLocations !== null) {
        const parsedLocations: SavedLocationData[] = JSON.parse(storedLocations);
        setSavedLocations(parsedLocations);
      } else {
        setSavedLocations([]);
      }
    } catch (e) {
      console.error("Failed to load saved locations.", e);
      Alert.alert("Error", "Gagal memuat lokasi tersimpan.");
      setSavedLocations([]);
    } finally {
        setIsLoading(false);
    }
  };

  const removeLocation = async (idToRemove: number) => {
    Alert.alert(
        "Hapus Lokasi",
        "Anda yakin ingin menghapus lokasi ini?",
        [
            { text: "Batal", style: "cancel" },
            {
                text: "Hapus",
                style: "destructive",
                onPress: async () => {
                    const updatedLocations = savedLocations.filter(loc => loc.id !== idToRemove);
                    setSavedLocations(updatedLocations);
                    try {
                        await AsyncStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify(updatedLocations));
                    } catch (e) {
                        console.error("Failed to remove location.", e);
                        Alert.alert("Error", "Gagal menghapus lokasi.");
                        loadSavedLocations(); // Reload if save fails
                    }
                }
            }
        ]
    );
  };

  const refreshWeatherData = async (idToRefresh: number) => {
      const locationToRefresh = savedLocations.find(loc => loc.id === idToRefresh);
      if (!locationToRefresh) return;

      try {
          const weatherData = await getWeatherByCity(locationToRefresh.name);
           if (weatherData.cod !== 200) {
               throw new Error(weatherData.message || "Gagal refresh data");
           }
          setSavedLocations(prevLocations => {
              const updated = prevLocations.map(loc => {
                  if (loc.id === idToRefresh) {
                      return {
                          ...loc,
                          temp: weatherData.main.temp,
                          icon: weatherData.weather[0].icon,
                          desc: weatherData.weather[0].description,
                      };
                  }
                  return loc;
              });
              // saveLocationsToStorage(updated); // Optional: save refreshed data
              return updated;
          });

      } catch (error: any) {
          console.error("Failed to refresh weather data for", locationToRefresh.name, error);
          Alert.alert("Refresh Gagal", `Tidak bisa memperbarui cuaca untuk ${locationToRefresh.name}.`);
      }
  };

  useFocusEffect(
    useCallback(() => {
      loadSavedLocations();
    }, [])
  );

  return (
    <LinearGradient
        colors={[themeColors.gradientStart, themeColors.gradientEnd]}
        style={styles.gradientContainer}
     >
        <SafeAreaView style={styles.safeArea}>
           <StatusBar barStyle="light-content" />
           <View style={styles.container}>
              <ThemedText type="title" style={styles.title}>Lokasi Tersimpan</ThemedText>

                {isLoading ? (
                     <ActivityIndicator size="large" color={themeColors.textPrimary} style={{ marginTop: 50 }} />
                ) : savedLocations.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="bookmark-border" size={60} color={themeColors.textSecondary} />
                        <ThemedText style={styles.emptyText}>
                            Anda belum menyimpan lokasi. Tekan ikon bookmark di halaman utama untuk menyimpan.
                        </ThemedText>
                    </View>
                ) : (
                    <FlatList
                        data={savedLocations}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <SavedLocationItem item={item} onRemove={removeLocation} onRefresh={refreshWeatherData} />
                        )}
                        style={styles.list}
                        contentContainerStyle={styles.listContent}
                    />
                )}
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
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 20 + 20 : 20,
  },
  title: {
    color: Colors.light.textPrimary,
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 28,
  },
  list: {
      flex: 1,
      marginTop: 10,
  },
  listContent: {
      paddingBottom: 20,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.cardBackground,
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
   itemInfo: {
    flex: 1,
    marginRight: 10,
  },
  itemCity: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.textPrimary,
    marginBottom: 3,
  },
  itemTemp: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    textTransform: 'capitalize',
  },
   itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
   actionButton: {
    marginLeft: 15,
    padding: 5,
  },
  emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 30,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    textAlign: 'center',
    color: Colors.light.textSecondary,
    lineHeight: 24,
  },
});