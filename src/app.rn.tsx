/*
 * @Author: bruce
 * @Date: 2025-04-01 09:55:01
 * @FilePath: /seek-fish-taro/src/app.rn.tsx
 * @Description:
 */
import { PropsWithChildren } from 'react';
import { useLaunch } from '@tarojs/taro';
import { PushyProvider, Pushy, usePushy } from 'react-native-update';
import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';
import { NATIVE_ENV, SEEK_FISH_VERSION } from '@/libs/nativeInfo';
import { usePush } from '@/libs/pushService/usePush';
import { useUserStore } from '@/store';
import _updateConfig from '../update.json';

import './style/tailwind.css';
import './app.scss';
import { initInLaunch } from './global';

function App({ children }: PropsWithChildren<any>) {
  useLaunch(options => {
    initInLaunch();
  });

  return children;
}

Sentry.init({
  dsn: 'https://c7c9755b1ab8dcb5637db01318ef106f@sentry.wuyushepin.com/2',
  debug: process.env.NODE_ENV === 'development',
  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  environment: NATIVE_ENV,
  sendDefaultPii: true,
  release: SEEK_FISH_VERSION,
});

export default Sentry.wrap(({ children }: PropsWithChildren<any>) => {
  const { appKey } = _updateConfig[Platform.OS];
  console.log('[SeekFish][App][热更新]: 热更新初始化', appKey);
  const pushyClient = new Pushy({
    appKey,
    // checkStrategy: 'both', // 启动和进入前台检查更新
    checkStrategy: 'onAppStart', // 仅在APP启动时检查更新
    updateStrategy: 'silentAndLater', // // 自动静默下载，但仅在用户退出app后重启时应用更新
    // 注意，默认情况下，在开发环境中不会检查更新
    // 如需在开发环境中调试更新，请设置debug为true
    // 但即便打开此选项，也仅能检查、下载热更，并不能实际应用热更。实际应用热更必须在release包中进行。
    // debug: true,
  });

  return (
    <PushyProvider client={pushyClient}>
      <App>{children}</App>
    </PushyProvider>
  );
});
