import { useQuery } from '@tanstack/react-query';
import { Linking } from 'react-native';
import { APP_VERSION } from '@/lib/app-info';
import { isApiConfigured } from '@/lib/config';
import { queryKeys } from '@/lib/query-keys';
import { isNewerVersion } from '@/lib/version';
import { appReleaseService } from '@/services/app-release.service';
import { useUpdateStore } from '@/stores/update-store';

const RELEASE_STALE_TIME_MS = 6 * 60 * 60 * 1000;

export const useAppUpdate = () => {
  const releaseQuery = useQuery({
    queryKey: queryKeys.appRelease.latest,
    queryFn: appReleaseService.getLatest,
    enabled: isApiConfigured,
    staleTime: RELEASE_STALE_TIME_MS,
    retry: 1,
  });
  const dismissedVersion = useUpdateStore((state) => state.dismissedVersion);
  const dismissVersion = useUpdateStore((state) => state.dismiss);

  const release = releaseQuery.data ?? null;
  const isAvailable = release !== null && isNewerVersion(release.version, APP_VERSION);
  const visible = release !== null && isAvailable && dismissedVersion !== release.version;

  const dismiss = () => {
    if (release !== null) dismissVersion(release.version);
  };

  const update = () => {
    if (release !== null) void Linking.openURL(release.releaseUrl);
  };

  return {
    visible,
    release,
    currentVersion: APP_VERSION,
    dismiss,
    update,
  };
};
