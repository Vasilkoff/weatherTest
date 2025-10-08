import { UserSession } from "@/types/auth";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SECURE_KEYS = {
  API_KEY: "openweather_api_key",
  USER_SESSION: "user_session",
};

export const secureStorageService = {
  async getApiKey(): Promise<string | null> {
    try {
      if (Platform.OS === "web") {
        return localStorage.getItem(SECURE_KEYS.API_KEY);
      } else {
        return await SecureStore.getItemAsync(SECURE_KEYS.API_KEY);
      }
    } catch {
      return null;
    }
  },

  async saveUserSession(sessionData: UserSession): Promise<boolean> {
    try {
      const sessionString = JSON.stringify(sessionData);
      if (Platform.OS === "web") {
        localStorage.setItem(SECURE_KEYS.USER_SESSION, sessionString);
      } else {
        await SecureStore.setItemAsync(SECURE_KEYS.USER_SESSION, sessionString);
      }
      return true;
    } catch {
      return false;
    }
  },

  async getUserSession(): Promise<UserSession | null> {
    try {
      let sessionString: string | null = null;
      if (Platform.OS === "web") {
        sessionString = localStorage.getItem(SECURE_KEYS.USER_SESSION);
      } else {
        sessionString = await SecureStore.getItemAsync(
          SECURE_KEYS.USER_SESSION,
        );
      }

      if (sessionString) {
        const session = JSON.parse(sessionString);
        return session;
      }
      return null;
    } catch {
      return null;
    }
  },

  async clearUserSession(): Promise<boolean> {
    try {
      if (Platform.OS === "web") {
        localStorage.removeItem(SECURE_KEYS.USER_SESSION);
      } else {
        await SecureStore.deleteItemAsync(SECURE_KEYS.USER_SESSION);
      }
      return true;
    } catch {
      return false;
    }
  },
};
