import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { getOAuthCallbackUrl } from '@/lib/auth-redirect';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoGoConfig: null, expoConfig: { hostUri: '192.168.0.10:8081' } },
}));

jest.mock('expo-linking', () => ({
  createURL: jest.fn(() => 'dompetkurn://auth/callback'),
}));

const constants = Constants as unknown as {
  expoGoConfig: { debuggerHost?: string } | null;
  expoConfig: { hostUri?: string } | null;
};

describe('getOAuthCallbackUrl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    constants.expoGoConfig = null;
    constants.expoConfig = { hostUri: '192.168.0.10:8081' };
  });

  it('memakai exp:// di Expo Go dengan debuggerHost', () => {
    constants.expoGoConfig = { debuggerHost: '192.168.0.10:8081' };
    expect(getOAuthCallbackUrl()).toBe('exp://192.168.0.10:8081/--/auth/callback');
    expect(Linking.createURL).not.toHaveBeenCalled();
  });

  it('memakai hostUri expoConfig bila debuggerHost tidak ada', () => {
    constants.expoGoConfig = {};
    expect(getOAuthCallbackUrl()).toBe('exp://192.168.0.10:8081/--/auth/callback');
  });

  it('memakai Linking.createURL di production', () => {
    expect(getOAuthCallbackUrl()).toBe('dompetkurn://auth/callback');
    expect(Linking.createURL).toHaveBeenCalledWith('auth/callback');
  });

  it('memakai Linking.createURL bila Expo Go tanpa host', () => {
    constants.expoGoConfig = {};
    constants.expoConfig = null;
    expect(getOAuthCallbackUrl()).toBe('dompetkurn://auth/callback');
  });
});
