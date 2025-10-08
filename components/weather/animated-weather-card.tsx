import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { weatherService } from "@/services/weather.service";
import { WeatherData } from "@/types/weather";
import React, { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

interface WeatherCardProps {
  weather: WeatherData;
}

export function AnimatedWeatherCard({ weather }: WeatherCardProps) {
  const temp = Math.round(weather.main.temp);
  const feelsLike = Math.round(weather.main.feels_like);
  const weatherIcon = weatherService.getWeatherIconUrl(weather.weather[0].icon);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(50);
  const scale = useSharedValue(0.8);
  const iconRotate = useSharedValue(0);
  const iconScale = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    translateY.value = withSpring(0, { damping: 12, stiffness: 90 });
    scale.value = withSpring(1, { damping: 10, stiffness: 100 });

    iconScale.value = withSequence(
      withTiming(1.2, { duration: 400, easing: Easing.out(Easing.back(1.5)) }),
      withSpring(1, { damping: 8, stiffness: 100 }),
    );
    iconRotate.value = withSequence(
      withTiming(10, { duration: 300 }),
      withTiming(-10, { duration: 300 }),
      withSpring(0, { damping: 8 }),
    );
  }, [weather.name]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: iconScale.value },
      { rotate: `${iconRotate.value}deg` },
    ],
  }));

  const AnimatedThemedView = Animated.createAnimatedComponent(ThemedView);

  return (
    <AnimatedThemedView style={[styles.container, containerStyle]}>
      <View style={styles.locationContainer}>
        <ThemedText type="title" style={styles.cityName}>
          {weather.name}
        </ThemedText>
        <ThemedText style={styles.country}>{weather.sys.country}</ThemedText>
      </View>

      <View style={styles.weatherContainer}>
        <Animated.View style={iconStyle}>
          <Image source={{ uri: weatherIcon }} style={styles.weatherIcon} />
        </Animated.View>
        <View style={styles.tempContainer}>
          <ThemedText style={styles.temperature}>{temp}°</ThemedText>
          <ThemedText style={styles.feelsLike}>
            Feels like {feelsLike}°
          </ThemedText>
        </View>
      </View>

      <View style={styles.descriptionContainer}>
        <ThemedText type="subtitle" style={styles.description}>
          {weather.weather[0].description.charAt(0).toUpperCase() +
            weather.weather[0].description.slice(1)}
        </ThemedText>
        <ThemedText style={styles.tempRange}>
          H: {Math.round(weather.main.temp_max)}° L:{" "}
          {Math.round(weather.main.temp_min)}°
        </ThemedText>
      </View>
    </AnimatedThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 24,
    marginVertical: 12,
    alignItems: "center",
  },
  locationContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  cityName: {
    fontSize: 36,
    fontWeight: "bold",
  },
  country: {
    fontSize: 18,
    opacity: 0.7,
    marginTop: 4,
  },
  weatherContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
    justifyContent: "center",
    width: "100%",
  },
  weatherIcon: {
    width: 100,
    height: 100,
  },
  tempContainer: {
    alignItems: "flex-start",
    marginLeft: 16,
    flex: 1,
    minHeight: 120,
    justifyContent: "center",
  },
  temperature: {
    fontSize: 80,
    fontWeight: "bold",
    lineHeight: 90,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  feelsLike: {
    fontSize: 18,
    opacity: 0.7,
    marginTop: 8,
    includeFontPadding: false,
  },
  descriptionContainer: {
    alignItems: "center",
    marginTop: 8,
  },
  description: {
    fontSize: 22,
    marginBottom: 8,
  },
  tempRange: {
    fontSize: 18,
    opacity: 0.7,
    includeFontPadding: false,
  },
});
