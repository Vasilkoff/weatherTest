import { WeatherData } from "@/types/weather";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CACHE_KEYS = {
  CURRENT_WEATHER: "weather_current",
  LAST_CITY: "weather_last_city",
  LAST_COORDS: "weather_last_coords",
};

interface CacheData<T> {
  data: T;
  city?: string;
  coords?: { lat: number; lon: number };
}

export const cacheService = {
  async saveCurrentWeather(weather: WeatherData): Promise<void> {
    try {
      const cacheData: CacheData<WeatherData> = {
        data: weather,
        city: weather.name,
      };
      await AsyncStorage.setItem(
        CACHE_KEYS.CURRENT_WEATHER,
        JSON.stringify(cacheData),
      );
    } catch (error) {
      console.error("Error saving current weather:", error);
    }
  },

  async getCurrentWeather(): Promise<WeatherData | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.CURRENT_WEATHER);
      if (!cached) {
        return null;
      }

      const cacheData: CacheData<WeatherData> = JSON.parse(cached);
      return cacheData.data;
    } catch (error) {
      console.log("Error getting current weather:", error);
      return null;
    }
  },

  async saveLastCity(city: string): Promise<void> {
    try {
      await AsyncStorage.setItem(CACHE_KEYS.LAST_CITY, city);
    } catch (error) {
      console.log("Error saving last city:", error);
    }
  },

  async saveLastCoords(lat: number, lon: number): Promise<void> {
    try {
      const coords = { lat, lon };
      await AsyncStorage.setItem(
        CACHE_KEYS.LAST_COORDS,
        JSON.stringify(coords),
      );
    } catch (error) {
      console.log("Error saving last coords:", error);
    }
  },
};
