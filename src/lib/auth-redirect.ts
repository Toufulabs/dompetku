import Constants from 'expo-constants';
import * as Linking from 'expo-linking';

const CALLBACK_PATH = 'auth/callback';

export const getOAuthCallbackUrl = (): string => {
  const expoGoHost =
    Constants.expoGoConfig?.debuggerHost ?? Constants.expoConfig?.hostUri ?? null;

  if (Constants.expoGoConfig && expoGoHost) {
    return `exp://${expoGoHost}/--/${CALLBACK_PATH}`;
  }

  return Linking.createURL(CALLBACK_PATH);
};
