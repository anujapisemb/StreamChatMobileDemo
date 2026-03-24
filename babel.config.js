module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@': './src',
          },
          extensions: ['.ios.ts', '.android.ts', '.ts', '.ios.tsx', '.android.tsx', '.tsx', '.json', '.js'],
        },
      ],
      // react-native-reanimated/plugin MUST be listed last
      'react-native-reanimated/plugin',
    ],
  };
};
