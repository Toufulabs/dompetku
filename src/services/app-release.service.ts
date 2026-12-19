import { apiClient } from '@/lib/api/client';
import type { AppRelease } from '@/types';

const getLatest = (): Promise<AppRelease> =>
  apiClient.get<AppRelease>('/api/v1/app/release', { withAuth: false });

export const appReleaseService = {
  getLatest,
};
