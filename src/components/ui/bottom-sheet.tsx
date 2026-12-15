import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

interface BottomSheetProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

const OPEN_DURATION = 260;
const CLOSE_DURATION = 200;
const BACKDROP_OPACITY = 0.45;

export const BottomSheet = ({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: BottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [progress] = useState(() => new Animated.Value(0));
  const [mounted, setMounted] = useState(visible);

  if (visible && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (visible) {
      Animated.timing(progress, {
        toValue: 1,
        duration: OPEN_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      return;
    }

    if (!mounted) return;

    Animated.timing(progress, {
      toValue: 0,
      duration: CLOSE_DURATION,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
  }, [visible, mounted, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [windowHeight, 0],
  });

  const backdropOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, BACKDROP_OPACITY],
  });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end"
      >
        <Animated.View
          pointerEvents="none"
          style={{ opacity: backdropOpacity }}
          className="absolute inset-0 bg-slate-950"
        />
        <Pressable accessibilityLabel="Tutup" className="absolute inset-0" onPress={onClose} />
        <Animated.View
          style={{ transform: [{ translateY }], paddingBottom: Math.max(insets.bottom, 14) }}
          className="max-h-[85%] rounded-t-4xl border-t border-slate-200/70 bg-white px-5 pt-2.5 dark:border-slate-800 dark:bg-slate-900"
        >
          <View className="mb-1 items-center py-1.5">
            <View className="h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700" />
          </View>
          {title ? (
            <View className="mb-4 flex-row items-start justify-between">
              <View className="flex-1">
                <Text className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {title}
                </Text>
                {subtitle ? (
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {subtitle}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityLabel="Tutup"
                onPress={onClose}
                hitSlop={8}
                className="h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <Ionicons name="close" size={16} color="#64748B" />
              </Pressable>
            </View>
          ) : null}
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
