import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useNetworkStore } from "@/stores/network.store";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

export function OfflineIndicator() {
  const { isConnected } = useNetworkStore();
  const opacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (!isConnected) {
      opacity.value = withTiming(1, { duration: 300 });
      pulseScale.value = withRepeat(
        withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    } else {
      opacity.value = withTiming(0, { duration: 300 });
      pulseScale.value = 1;
    }
  }, [isConnected, opacity, pulseScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  if (isConnected) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <ThemedView style={styles.content}>
        <IconSymbol name="wifi.slash" size={20} color="#FF9500" />
        <ThemedView style={styles.textContainer}>
          <ThemedText style={styles.title}>Offline Mode</ThemedText>
          <ThemedText style={styles.subtitle}>Showing cached data</ThemedText>
        </ThemedView>
      </ThemedView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 149, 0, 0.15)",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 149, 0, 0.3)",
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
    backgroundColor: "transparent",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF9500",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    opacity: 0.8,
    color: "#FF9500",
  },
});
