import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { CardShadow, TabBarBottomOffset, TabBarHeight } from '@/lib/theme';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';

interface TabMeta {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

const TAB_META: Record<string, TabMeta> = {
  dashboard: { label: 'Beranda', icon: 'grid-outline', activeIcon: 'grid' },
  transactions: { label: 'Transaksi', icon: 'receipt-outline', activeIcon: 'receipt' },
  categories: { label: 'Kategori', icon: 'pricetags-outline', activeIcon: 'pricetags' },
  settings: { label: 'Akun', icon: 'settings-outline', activeIcon: 'settings' },
};

/** Tab bar mengambang: ikon + label kecil, item aktif diberi latar pil. */
export const AppTabBar = ({ state, navigateToTab, insets }: BottomTabBarProps) => (
  <View
    style={[CardShadow, { bottom: Math.max(insets.bottom, TabBarBottomOffset), height: TabBarHeight }]}
    className="absolute left-4 right-4 flex-row items-center rounded-full border border-slate-200/80 bg-white px-1.5 py-1.5 dark:border-slate-800 dark:bg-slate-900"
  >
    {state.routes.map((route, index) => {
      const isFocused = state.index === index;
      const meta = TAB_META[route.name] ?? {
        label: route.name,
        icon: 'ellipse-outline' as const,
        activeIcon: 'ellipse' as const,
      };

      return (
        <Pressable
          key={route.key}
          accessibilityRole="button"
          accessibilityLabel={meta.label}
          accessibilityState={{ selected: isFocused }}
          onPress={() => {
            if (!isFocused) navigateToTab(route.key);
          }}
          className={`flex-1 items-center justify-center gap-0.5 rounded-full py-1.5 ${
            isFocused ? 'bg-brand-50 dark:bg-brand-900/40' : ''
          }`}
        >
          <Ionicons
            name={isFocused ? meta.activeIcon : meta.icon}
            size={18}
            color={isFocused ? '#059669' : '#94A3B8'}
          />
          <Text
            className={`text-[10px] ${
              isFocused
                ? 'font-semibold text-brand-700 dark:text-brand-300'
                : 'font-medium text-slate-400'
            }`}
          >
            {meta.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
