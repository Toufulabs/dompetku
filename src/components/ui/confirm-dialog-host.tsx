import { Modal, Pressable, Text, View } from 'react-native';
import { useConfirmStore } from '@/stores/confirm-store';

/**
 * Host dialog konfirmasi dari store.
 * Pemakaian: `if (await confirm({ title, message, destructive: true })) { ... }`
 */
export const ConfirmDialogHost = () => {
  const options = useConfirmStore((state) => state.options);
  const resolve = useConfirmStore((state) => state.resolve);

  const handleCancel = () => resolve(false);
  const handleConfirm = () => resolve(true);

  return (
    <Modal visible={Boolean(options)} transparent animationType="fade" onRequestClose={handleCancel}>
      <View className="flex-1 items-center justify-center bg-slate-950/50 px-6">
        <Pressable className="absolute inset-0" onPress={handleCancel} />
        <View className="w-full rounded-3xl bg-white p-6 dark:bg-slate-900">
          <Text className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {options?.title}
          </Text>
          <Text className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
            {options?.message}
          </Text>
          <View className="mt-6 flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={handleCancel}
              className="flex-1 items-center rounded-2xl border border-slate-200 py-3 dark:border-slate-700"
            >
              <Text className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {options?.cancelLabel ?? 'Batal'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={handleConfirm}
              className={`flex-1 items-center rounded-2xl py-3 ${
                options?.destructive ? 'bg-red-600' : 'bg-brand-500'
              }`}
            >
              <Text className="text-sm font-semibold text-white">
                {options?.confirmLabel ?? 'Ya'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};
