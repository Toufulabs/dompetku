import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardShadow, TabBarBottomOffset, TabBarHeight } from '@/lib/theme';

interface FabProps {
  onPress: () => void;
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel: string;
}

/** Tombol aksi mengambang, selalu berada di atas tab bar dengan jarak tetap. */
export const Fab = ({ onPress, label, icon = 'add', accessibilityLabel }: FabProps) => {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, TabBarBottomOffset) + TabBarHeight + 24;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[CardShadow, { bottom }]}
      className="absolute right-4 flex-row items-center gap-1.5 rounded-full bg-brand-500 px-4 py-3 active:bg-brand-600"
    >
      <Ionicons name={icon} size={18} color="#FFFFFF" />
      {label ? <Text className="text-[13px] font-semibold text-white">{label}</Text> : null}
    </Pressable>
  );
};
