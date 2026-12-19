import { describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { appReleaseService } from '@/services/app-release.service';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn() },
}));

const getMock = jest.mocked(apiClient.get);

describe('appReleaseService', () => {
  it('mengambil rilis terbaru dari backend tanpa auth', async () => {
    const release = {
      version: '1.4.0',
      tag: 'v1.4.0',
      notes: '- Fitur baru',
      releaseUrl: 'https://github.com/Toufulabs/dompetku/releases/tag/v1.4.0',
      publishedAt: '2026-12-19T00:00:00Z',
    };
    getMock.mockResolvedValue(release as never);
    await expect(appReleaseService.getLatest()).resolves.toEqual(release);
    expect(getMock).toHaveBeenCalledWith('/api/v1/app/release', { withAuth: false });
  });
});
