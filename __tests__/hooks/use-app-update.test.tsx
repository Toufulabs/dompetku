import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { useAppUpdate } from '@/hooks/use-app-update';
import { appReleaseService } from '@/services/app-release.service';
import { useUpdateStore } from '@/stores/update-store';
import { createQueryWrapper } from '../test-utils/query-wrapper';

let mockApiConfigured = true;

jest.mock('@/lib/config', () => ({
  get isApiConfigured() {
    return mockApiConfigured;
  },
}));
jest.mock('@/lib/app-info', () => ({ APP_VERSION: '1.3.13' }));
jest.mock('@/services/app-release.service', () => ({ appReleaseService: { getLatest: jest.fn() } }));

const getLatestMock = jest.mocked(appReleaseService.getLatest);
const release = {
  version: '1.4.0',
  tag: 'v1.4.0',
  notes: '- Fitur baru',
  releaseUrl: 'https://github.com/Toufulabs/dompetku/releases/tag/v1.4.0',
  publishedAt: '2026-12-19T00:00:00Z',
};

describe('useAppUpdate', () => {
  let openURLSpy: jest.SpiedFunction<typeof Linking.openURL>;

  beforeEach(() => {
    jest.clearAllMocks();
    useUpdateStore.setState({ dismissedVersion: null });
    mockApiConfigured = true;
    openURLSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  });

  afterEach(() => {
    openURLSpy.mockRestore();
  });

  it('aman saat rilis belum termuat', async () => {
    mockApiConfigured = false;
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    expect(result.current.release).toBeNull();
    expect(result.current.visible).toBe(false);
    await act(async () => {
      result.current.update();
      result.current.dismiss();
    });
    expect(openURLSpy).not.toHaveBeenCalled();
  });

  it('menampilkan pembaruan baru, membuka URL rilis, dan menyimpan Nanti', async () => {
    getLatestMock.mockResolvedValue(release);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    await waitFor(() => expect(result.current.release).toEqual(release));
    expect(result.current.visible).toBe(true);
    expect(result.current.currentVersion).toBe('1.3.13');

    await act(async () => {
      result.current.update();
    });
    expect(openURLSpy).toHaveBeenCalledWith(release.releaseUrl);

    await act(async () => {
      result.current.dismiss();
    });
    expect(useUpdateStore.getState().dismissedVersion).toBe('1.4.0');
    expect(result.current.visible).toBe(false);
  });

  it('tidak menampilkan dialog untuk versi yang sudah di-lewati', async () => {
    useUpdateStore.setState({ dismissedVersion: '1.4.0' });
    getLatestMock.mockResolvedValue(release);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    await waitFor(() => expect(result.current.release).toEqual(release));
    expect(result.current.visible).toBe(false);
  });

  it('tidak menampilkan dialog jika rilis tidak lebih baru', async () => {
    getLatestMock.mockResolvedValue({ ...release, version: '1.3.13' });
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useAppUpdate(), { wrapper });

    await waitFor(() => expect(result.current.release?.version).toBe('1.3.13'));
    expect(result.current.visible).toBe(false);

    await act(async () => {
      result.current.update();
    });
    expect(openURLSpy).toHaveBeenCalledWith(release.releaseUrl);
    await act(async () => {
      result.current.dismiss();
    });
    expect(useUpdateStore.getState().dismissedVersion).toBe('1.3.13');
  });
});
