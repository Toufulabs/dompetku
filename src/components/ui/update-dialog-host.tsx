import { UpdateDialog } from '@/components/ui/update-dialog';
import { useAppUpdate } from '@/hooks/use-app-update';

export const UpdateDialogHost = () => {
  const { visible, release, currentVersion, dismiss, update } = useAppUpdate();

  if (release === null) return null;

  return (
    <UpdateDialog
      visible={visible}
      currentVersion={currentVersion}
      release={release}
      onDismiss={dismiss}
      onUpdate={update}
    />
  );
};
