const { withAppBuildGradle } = require('expo/config-plugins');

const SPLITS_BLOCK = `    splits {
        abi {
            enable true
            reset()
            include 'armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'
            universalApk true
        }
    }
`;

const withAbiSplits = (config) =>
  withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('with-abi-splits hanya mendukung android/app/build.gradle (groovy).');
    }

    let contents = cfg.modResults.contents;
    if (contents.includes('splits {') || contents.includes('splits{')) {
      return cfg;
    }

    const anchor = contents.indexOf('signingConfigs {');
    if (anchor === -1) {
      throw new Error('with-abi-splits tidak menemukan blok signingConfigs di build.gradle.');
    }

    contents = contents.slice(0, anchor) + SPLITS_BLOCK + contents.slice(anchor);
    cfg.modResults.contents = contents;
    return cfg;
  });

module.exports = withAbiSplits;
