const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_SIGNING_BLOCK = `
        release {
            def keystorePath = System.getenv("ANDROID_KEYSTORE_PATH")
            storeFile file(keystorePath ?: "release.keystore")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }`;

const withReleaseSigning = (config) =>
  withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('with-release-signing hanya mendukung android/app/build.gradle (groovy).');
    }

    let contents = cfg.modResults.contents;
    if (contents.includes('signingConfigs.release')) {
      return cfg;
    }

    const buildTypesIndex = contents.indexOf('buildTypes {');
    const head = contents.slice(0, buildTypesIndex);
    const tail = contents
      .slice(buildTypesIndex)
      .replace(
        /(release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
        '$1signingConfig signingConfigs.release',
      );

    contents = (head + tail).replace(
      /signingConfigs\s*\{/,
      (match) => `${match}${RELEASE_SIGNING_BLOCK}`,
    );

    cfg.modResults.contents = contents;
    return cfg;
  });

module.exports = withReleaseSigning;
