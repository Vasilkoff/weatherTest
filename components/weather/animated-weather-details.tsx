import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { WeatherData } from '@/types/weather';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface WeatherDetailsProps {
  weather: WeatherData;
}

interface DetailItemProps {
  icon: string;
  label: string;
  value: string;
  delay: number;
}

function AnimatedDetailItem({ icon, label, value, delay }: DetailItemProps) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(-30);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.quad) })
    );
    translateX.value = withDelay(
      delay,
      withSpring(0, { damping: 12, stiffness: 90 })
    );
    scale.value = withDelay(
      delay,
      withSpring(1, { damping: 10, stiffness: 100 })
    );
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.detailItem, animatedStyle]}>
      <IconSymbol name={icon as any} size={28} color='#808080' />
      <View style={styles.detailText}>
        <ThemedText style={styles.detailLabel}>{label}</ThemedText>
        <ThemedText style={styles.detailValue}>{value}</ThemedText>
      </View>
    </Animated.View>
  );
}

export function AnimatedWeatherDetails({ weather }: WeatherDetailsProps) {
  const containerOpacity = useSharedValue(0);
  const containerTranslateY = useSharedValue(30);

  useEffect(() => {
    containerOpacity.value = withTiming(1, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
    containerTranslateY.value = withSpring(0, { damping: 12, stiffness: 90 });
  }, [weather.name]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [{ translateY: containerTranslateY.value }],
  }));

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getWindDirection = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(deg / 45) % 8;
    return directions[index];
  };

  const AnimatedThemedView = Animated.createAnimatedComponent(ThemedView);

  return (
    <AnimatedThemedView style={[styles.container, containerStyle]}>
      <ThemedText type='subtitle' style={styles.title}>
        Weather Details
      </ThemedText>

      <View style={styles.grid}>
        <AnimatedDetailItem
          icon='humidity'
          label='Humidity'
          value={`${weather.main.humidity}%`}
          delay={0}
        />
        <AnimatedDetailItem
          icon='wind'
          label='Wind Speed'
          value={`${weather.wind.speed} m/s ${getWindDirection(weather.wind.deg)}`}
          delay={100}
        />
        <AnimatedDetailItem
          icon='gauge'
          label='Pressure'
          value={`${weather.main.pressure} hPa`}
          delay={200}
        />
        <AnimatedDetailItem
          icon='eye'
          label='Visibility'
          value={`${(weather.visibility / 1000).toFixed(1)} km`}
          delay={300}
        />
        <AnimatedDetailItem
          icon='sunrise'
          label='Sunrise'
          value={formatTime(weather.sys.sunrise)}
          delay={400}
        />
        <AnimatedDetailItem
          icon='sunset'
          label='Sunset'
          value={formatTime(weather.sys.sunset)}
          delay={500}
        />
      </View>
    </AnimatedThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 20,
    marginVertical: 12,
  },
  title: {
    fontSize: 22,
    marginBottom: 16,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    borderRadius: 12,
    minHeight: 80,
  },
  detailText: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 6,
    includeFontPadding: false,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '600',
    includeFontPadding: false,
    lineHeight: 22,
  },
});
