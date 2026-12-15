import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore } from '@/stores/toast-store';
import type { ToastVariant } from '@/stores/toast-store';

const VARIANT_STYLE: Record<ToastVariant, { container: string; icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  success: { container: 'bg-emerald-600', icon: 'checkmark-circle', color: '#FFFFFF' },
  error: { container: 'bg-red-600', icon: 'alert-circle', color: '#FFFFFF' },
  info: { container: 'bg-slate-800', icon: 'information-circle', color: '#FFFFFF' },
};

/** Menampilkan satu toast di atas layar; dipasang sekali di root layout. */
export const ToastHost = () => {
  const current = useToastStore((state) => state.current);
  const hide = useToastStore((state) => state.hide);
  const insets = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!current) {
      opacity.setValue(0);
      return;
    }

    Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();

    const timeout = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => hide());
    }, 2600);

    return () => clearTimeout(timeout);
  }, [current, hide, opacity]);

  if (!current) return null;

  const style = VARIANT_STYLE[current.variant];

  return (
    <View
      pointerEvents="none"
      className="absolute left-0 right-0 z-50 items-center px-4"
      style={{ top: insets.top + 8 }}
    >
      <Animated.View style={{ opacity }} className="w-full">
        <View
          className={`flex-row items-center gap-2 rounded-2xl px-4 py-3 ${style.container}`}
        >
          <Ionicons name={style.icon} size={18} color={style.color} />
          <Text className="flex-1 text-sm font-medium text-white">{current.message}</Text>
        </View>
      </Animated.View>
    </View>
  );
};
