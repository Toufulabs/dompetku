import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardVisible } from '@/hooks/use-keyboard-visible';
import { CardShadow, TabBarBottomOffset, TabBarHeight } from '@/lib/theme';

interface FabProps {
  onPress: () => void;
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel: string;
}

export const Fab = ({ onPress, label, icon = 'add', accessibilityLabel }: FabProps) => {
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();
  const [progress] = useState(() => new Animated.Value(0));
  const bottom = Math.max(insets.bottom, TabBarBottomOffset) + TabBarHeight + 14;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: isKeyboardVisible ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isKeyboardVisible, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 120],
  });

  return (
    <Animated.View
      pointerEvents={isKeyboardVisible ? 'none' : 'auto'}
      style={{ position: 'absolute', right: 16, bottom, transform: [{ translateY }] }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={CardShadow}
        className="flex-row items-center gap-2 rounded-full bg-brand-500 px-5 py-3.5 active:bg-brand-600"
      >
        <Ionicons name={icon} size={20} color="#FFFFFF" />
        {label ? <Text className="text-sm font-semibold text-white">{label}</Text> : null}
      </Pressable>
    </Animated.View>
  );
};
