import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React, { useState } from "react";
import {
  Keyboard,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SearchBarProps {
  onSearch: (city: string) => void;
  onLocationPress: () => void;
}

export function AnimatedSearchBar({
  onSearch,
  onLocationPress,
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const searchScale = useSharedValue(1);
  const locationScale = useSharedValue(1);
  const searchBorderWidth = useSharedValue(0);
  const clearButtonOpacity = useSharedValue(0);
  const clearButtonScale = useSharedValue(0);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
      Keyboard.dismiss();

      searchScale.value = withSpring(0.95, { damping: 10 });
      setTimeout(() => {
        searchScale.value = withSpring(1, { damping: 8 });
      }, 100);
    }
  };

  const handleLocationPress = () => {
    onLocationPress();

    locationScale.value = withSpring(0.85, { damping: 10, stiffness: 200 });
    setTimeout(() => {
      locationScale.value = withSpring(1, { damping: 8, stiffness: 100 });
    }, 100);
  };

  const handleFocus = () => {
    searchBorderWidth.value = withSpring(2, { damping: 12 });
  };

  const handleBlur = () => {
    searchBorderWidth.value = withSpring(0, { damping: 12 });
  };

  const handleTextChange = (text: string) => {
    setSearchQuery(text);
    if (text.length > 0) {
      clearButtonOpacity.value = withTiming(1, { duration: 200 });
      clearButtonScale.value = withSpring(1, { damping: 8 });
    } else {
      clearButtonOpacity.value = withTiming(0, { duration: 150 });
      clearButtonScale.value = withSpring(0, { damping: 8 });
    }
  };

  const handleClear = () => {
    setSearchQuery("");
    clearButtonOpacity.value = withTiming(0, { duration: 150 });
    clearButtonScale.value = withSpring(0, { damping: 8 });
  };

  const searchContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: searchScale.value }],
    borderWidth: searchBorderWidth.value,
    borderColor: "#007AFF",
  }));

  const locationButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: locationScale.value }],
  }));

  const clearButtonStyle = useAnimatedStyle(() => ({
    opacity: clearButtonOpacity.value,
    transform: [{ scale: clearButtonScale.value }],
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <Animated.View
        style={[
          styles.searchContainer,
          {
            backgroundColor: isDark ? "#2C2C2E" : "#F2F2F7",
          },
          searchContainerStyle,
        ]}
      >
        <IconSymbol name="magnifyingglass" size={20} color="#808080" />
        <TextInput
          style={[
            styles.input,
            {
              color: isDark ? "#FFFFFF" : "#000000",
            },
          ]}
          placeholder="Search city..."
          placeholderTextColor="#808080"
          value={searchQuery}
          onChangeText={handleTextChange}
          onSubmitEditing={handleSearch}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Animated.View style={clearButtonStyle}>
            <TouchableOpacity
              onPress={handleClear}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <IconSymbol name="xmark.circle.fill" size={20} color="#808080" />
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>

      <Animated.View style={locationButtonStyle}>
        <TouchableOpacity
          style={[
            styles.locationButton,
            {
              backgroundColor: isDark ? "#2C2C2E" : "#F2F2F7",
            },
          ]}
          onPress={handleLocationPress}
          activeOpacity={0.7}
        >
          <IconSymbol name="location.fill" size={24} color="#007AFF" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  locationButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
