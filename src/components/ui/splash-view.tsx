import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import logo from '@/assets/images/logo.png';

/** Logo aplikasi dengan animasi fade + scale; dipakai saat aplikasi dibuka. */
export const SplashView = () => {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress]);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Animated.Image
        source={logo}
        resizeMode="contain"
        style={{ width: 200, height: 200, opacity: progress, transform: [{ scale }] }}
      />
    </View>
  );
};
