import { beforeEach, describe, expect, it } from '@jest/globals';
import { tokenStore } from '@/lib/token-store';

describe('tokenStore', () => {
  beforeEach(async () => {
    await tokenStore.clear();
  });

  it('menyimpan, membaca, dan menghapus token', async () => {
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(await tokenStore.getRefreshToken()).toBeNull();

    await tokenStore.setTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    expect(await tokenStore.getAccessToken()).toBe('access-1');
    expect(await tokenStore.getRefreshToken()).toBe('refresh-1');

    await tokenStore.clear();
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(await tokenStore.getRefreshToken()).toBeNull();
  });
});
