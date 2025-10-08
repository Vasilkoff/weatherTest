import { useColorScheme } from "@/hooks/use-color-scheme";
import NetInfo from "@react-native-community/netinfo";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import "react-native-reanimated";

import { useAuthStore } from "@/stores/auth.store";

import { useNetworkStore } from "@/stores/network.store";
import {
  FirebaseAuthTypes,
  getAuth,
  onAuthStateChanged,
} from "@react-native-firebase/auth";

export default function RootLayout() {
  const [initializing, setInitializing] = useState(true);
  const { setUser: setStoreUser, user, loadUserFromStorage } = useAuthStore();
  const { setIsConnected } = useNetworkStore();
  const router = useRouter();
  const segment = useSegments();

  const handleAuthStateChanged = useCallback(
    (user: FirebaseAuthTypes.User | null) => {
      setStoreUser(user);
      if (initializing) {
        setInitializing(false);
      }
    },
    [setStoreUser, initializing],
  );

  useEffect(() => {
    const subscriber = onAuthStateChanged(getAuth(), handleAuthStateChanged);
    const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    return () => {
      subscriber();
      unsubscribeNetInfo();
    };
  }, [handleAuthStateChanged, setIsConnected]);

  useEffect(() => {
    if (initializing) {
      return;
    }

    const isOnHomePage = segment[0] === "(tabs)";

    if (user && !isOnHomePage) {
      router.replace("/(tabs)");
    } else if (!user && isOnHomePage) {
      router.replace("/login");
    }
  }, [user, initializing, router, segment]);

  useEffect(() => {
    const { isConnected } = useNetworkStore.getState();
    if (!isConnected) {
      loadUserFromStorage().then(() => {
        setInitializing(false);
      });
    }
  }, [loadUserFromStorage]);

  const colorScheme = useColorScheme();

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Slot />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
