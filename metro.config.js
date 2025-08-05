const { getDefaultConfig } = require('@react-native/metro-config');
const { getMetroConfig } = require('@tarojs/rn-supporter');
const { mergeConfig } = require('metro-config');
const { withSentryConfig } = require('@sentry/react-native/metro');

module.exports = (async function () {
  // 官方 RN 默认配置
  const defaultConfig = getDefaultConfig(__dirname);

  // Taro 配置
  const taroConfig = await getMetroConfig();

  // 合并两个配置（顺序：先 default，再 taro，以 taro 为准）
  const merged = mergeConfig(defaultConfig, taroConfig);

  return withSentryConfig(merged);
})();
