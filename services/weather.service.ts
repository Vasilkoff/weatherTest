import { WeatherData } from "@/types/weather";
import axios, { isAxiosError } from "axios";
import { cacheService } from "./cache.service";
import { secureStorageService } from "./secure-storage.service";

const API_KEY =
process.env.EXPO_PUBLIC_WEATHER_API_KEY || "6712254c5cf419a283b355c5fc7ee1b4";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

export const weatherService = {
  async getApiKey(): Promise<string> {
    const storedKey = await secureStorageService.getApiKey();
    return storedKey || API_KEY;
  },

  async isOnline(): Promise<boolean> {
    try {
      const response = await axios.get("https://www.google.com", {
        timeout: 3000,
      });
      return response.status === 200;
    } catch {
      return false;
    }
  },
  async getCurrentWeatherByCity(
    city: string,
    useCache = true,
  ): Promise<WeatherData> {
    try {
      const apiKey = await this.getApiKey();
      const response = await axios.get<WeatherData>(`${BASE_URL}/weather`, {
        params: {
          q: city,
          appid: apiKey,
          units: "metric",
        },
        timeout: 10000, // 10 second timeout
      });

      if (useCache) {
        await cacheService.saveCurrentWeather(response.data);
        await cacheService.saveLastCity(city);
      }

      return response.data;
    } catch (error) {
      if (
        isAxiosError(error) &&
        (error.code === "ECONNABORTED" || error.message === "Network Error")
      ) {
        const cached = await cacheService.getCurrentWeather();
        if (cached && cached.name.toLowerCase() === city.toLowerCase()) {
          return cached;
        }
      }

      if (isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to fetch weather data",
        );
      }
      throw error;
    }
  },

  async getCurrentWeatherByCoords(
    lat: number,
    lon: number,
    useCache = true,
  ): Promise<WeatherData> {
    try {
      const apiKey = await this.getApiKey();

      const response = await axios.get<WeatherData>(`${BASE_URL}/weather`, {
        params: {
          lat,
          lon,
          appid: apiKey,
          units: "metric",
        },
        timeout: 10000,
      });

      if (useCache) {
        await cacheService.saveCurrentWeather(response.data);
        await cacheService.saveLastCoords(lat, lon);
      }

      return response.data;
    } catch (error) {
      if (
        isAxiosError(error) &&
        (error.code === "ECONNABORTED" || error.message === "Network Error")
      ) {
        const cached = await cacheService.getCurrentWeather();
        if (cached) {
          return cached;
        }
      }

      if (isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to fetch weather data",
        );
      }
      throw error;
    }
  },

  getWeatherIconUrl(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
  },
};
