import { OfflineIndicator } from "@/components/offline-indicator";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AnimatedSearchBar } from "@/components/weather/animated-search-bar";
import { AnimatedWeatherCard } from "@/components/weather/animated-weather-card";
import { AnimatedWeatherDetails } from "@/components/weather/animated-weather-details";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { cacheService } from "@/services/cache.service";
import { weatherService } from "@/services/weather.service";
import { WeatherData } from "@/types/weather";
import * as Location from "expo-location";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

export default function HomePage() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const colorScheme = useColorScheme();

  const requestLocationAndFetchWeather = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        await fetchWeatherByCity("London");
        setError(
          "Location permission not granted. Showing weather for London.",
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      await fetchWeatherByCoords(
        location.coords.latitude,
        location.coords.longitude,
      );
    } catch {
      setError("Failed to get location. Please search for a city.");
      await fetchWeatherByCity("London");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWeatherByCoords = async (lat: number, lon: number) => {
    try {
      setError(null);
      const weatherData = await weatherService.getCurrentWeatherByCoords(
        lat,
        lon,
      );
      setWeather(weatherData);
    } catch {
      const cachedWeather = await cacheService.getCurrentWeather();

      if (cachedWeather) {
        setWeather(cachedWeather);
        setError("Using cached data. Check your internet connection.");
      } else {
        const message = "Failed to fetch weather";
        setError(message);
        Alert.alert("Error", message);
      }
    }
  };

  const fetchWeatherByCity = async (city: string) => {
    try {
      setLoading(true);
      setError(null);
      const weatherData = await weatherService.getCurrentWeatherByCity(city);
      setWeather(weatherData);
    } catch {
      const cachedWeather = await cacheService.getCurrentWeather();

      if (
        cachedWeather &&
        cachedWeather.name.toLowerCase() === city.toLowerCase()
      ) {
        setWeather(cachedWeather);
        setError("Using cached data. Check your internet connection.");
      } else {
        const message = "Failed to fetch weather";
        setError(message);
        Alert.alert("Error", message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    if (weather) {
      await fetchWeatherByCity(weather.name);
    } else {
      await requestLocationAndFetchWeather();
    }
    setRefreshing(false);
  };

  const handleLocationPress = async () => {
    await requestLocationAndFetchWeather();
  };

  const handleSearch = async (city: string) => {
    await fetchWeatherByCity(city);
  };

  useEffect(() => {
    const loadInitialWeather = async () => {
      try {
        setLoading(true);

        const cachedWeather = await cacheService.getCurrentWeather();

        if (cachedWeather) {
          setWeather(cachedWeather);
          setError("Using cached data. Updating...");
        }

        await requestLocationAndFetchWeather();
      } catch {}
    };

    loadInitialWeather();
  }, [requestLocationAndFetchWeather]);

  return (
    <ThemedView style={styles.container}>
      <AnimatedSearchBar
        onSearch={handleSearch}
        onLocationPress={handleLocationPress}
      />

      <OfflineIndicator />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colorScheme === "dark" ? "#FFFFFF" : "#000000"}
          />
        }
      >
        {loading && !weather && (
          <Animated.View
            entering={FadeIn.duration(400)}
            exiting={FadeOut.duration(300)}
            style={styles.centerContainer}
          >
            <ActivityIndicator size="large" color="#007AFF" />
            <ThemedText style={styles.loadingText}>
              Loading weather data...
            </ThemedText>
          </Animated.View>
        )}

        {error && !weather && (
          <Animated.View
            entering={FadeIn.duration(400)}
            style={styles.centerContainer}
          >
            <ThemedText style={styles.errorText}>{error}</ThemedText>
            <ThemedText style={styles.errorSubtext}>
              Try searching for a city or check your connection
            </ThemedText>
          </Animated.View>
        )}

        {weather && (
          <Animated.View entering={FadeIn.duration(500)} key={weather.name}>
            {error && (
              <ThemedView style={styles.warningContainer}>
                <ThemedText style={styles.warningText}>{error}</ThemedText>
              </ThemedView>
            )}
            <AnimatedWeatherCard weather={weather} />
            <AnimatedWeatherDetails weather={weather} />
          </Animated.View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    opacity: 0.7,
  },
  errorText: {
    fontSize: 18,
    textAlign: "center",
    paddingHorizontal: 32,
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  warningContainer: {
    backgroundColor: "rgba(255, 149, 0, 0.2)",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  warningText: {
    fontSize: 14,
    textAlign: "center",
    color: "#FF9500",
  },
  footer: {
    alignItems: "center",
    marginTop: 24,
    paddingBottom: 16,
  },
  footerText: {
    fontSize: 12,
    opacity: 0.5,
    textAlign: "center",
  },
  debugContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    gap: 10,
  },
  debugButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  debugButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
});
