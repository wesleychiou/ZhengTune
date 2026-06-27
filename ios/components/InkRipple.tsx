// 音準對齊時的水墨漣漪動畫
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';

type Props = {
  trigger: boolean;
  size: number;
};

function RippleRing({ delay, size }: { delay: number; size: number }) {
  const scale = useSharedValue(0.3);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })
    );
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(0.35, { duration: 100 }),
        withTiming(0, { duration: 800, easing: Easing.out(Easing.cubic) })
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.ring,
        animStyle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: Colors.jade,
        },
      ]}
    />
  );
}

export function InkRipple({ trigger, size }: Props) {
  const [key, setKey] = React.useState(0);

  useEffect(() => {
    if (trigger) setKey((k) => k + 1);
  }, [trigger]);

  if (!trigger) return null;

  return (
    <View style={[styles.container, { width: size, height: size }]} pointerEvents="none">
      {[0, 150, 300].map((delay, i) => (
        <RippleRing key={`${key}-${i}`} delay={delay} size={size * (0.5 + i * 0.18)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1.5,
  },
});
