import packageJson from '../../package.json';

/** Versi aplikasi diambil dari package.json (satu sumber dengan rilis NPM). */
export const APP_VERSION: string = packageJson.version;
