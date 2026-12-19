import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import type { AppRelease } from '@/types';

const formatNotes = (raw: string): string =>
  raw
    .split('\n')
    .map((line) => line.replace(/^#+\s*/, '').replace(/\*\*/g, ''))
    .join('\n')
    .trim();

interface UpdateDialogProps {
  visible: boolean;
  currentVersion: string;
  release: AppRelease;
  onUpdate: () => void;
  onDismiss: () => void;
}

export const UpdateDialog = ({
  visible,
  currentVersion,
  release,
  onUpdate,
  onDismiss,
}: UpdateDialogProps) => {
  const notes = formatNotes(release.notes);

  return (
    <BottomSheet
      visible={visible}
      title="Pembaruan tersedia"
      subtitle={`Versi ${release.version} sudah dirilis`}
      onClose={onDismiss}
    >
      <View className="gap-4">
        <View className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <Text className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
            Versi terpasang
          </Text>
          <Text className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
            {currentVersion}
          </Text>
        </View>

        <View>
          <Text className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
            Catatan rilis
          </Text>
          <ScrollView className="mt-2 max-h-52">
            <Text className="text-sm leading-6 text-slate-700 dark:text-slate-300">
              {notes.length > 0
                ? notes
                : 'Catatan rilis belum tersedia. Buka halaman rilis GitHub untuk detailnya.'}
            </Text>
          </ScrollView>
        </View>

        <View className="gap-2">
          <Button
            label="Update Sekarang"
            size="lg"
            fullWidth
            onPress={onUpdate}
            icon={<Ionicons name="download-outline" size={18} color="#FFFFFF" />}
          />
          <Button label="Nanti" variant="ghost" size="lg" fullWidth onPress={onDismiss} />
        </View>
      </View>
    </BottomSheet>
  );
};
