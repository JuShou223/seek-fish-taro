/*
 * @Author: bruce
 * @Date: 2024-12-06 11:28:02
 * @FilePath: /seek-fish-taro/src/store/env.ts
 * @Description:
 */
import Taro from '@tarojs/taro';
import { createStore } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { TaroStorage } from '@/libs/taroStorage';

export const HOST_MAP: {
  [key: string]: {
    api: string;
    imWxWsAddr: string;
    imRNWsAddr: string;
    imApiAddr: string;
  };
} = {
  test: {
    api: 'https://gate-test.wuyushepin.com',
    imWxWsAddr: 'wss://imwxws-test.wuyushepin.com',
    imRNWsAddr: 'wss://imws-test.wuyushepin.com',
    imApiAddr: 'https://im-test.wuyushepin.com/api',
  },
  pre: {
    api: 'https://gate.wuyushepin.com',
    imWxWsAddr: 'wss://imwxws.wuyushepin.com',
    imRNWsAddr: 'wss://imws.wuyushepin.com',
    imApiAddr: 'https://im.wuyushepin.com/api',
  },
  prod: {
    api: 'https://gate.wuyushepin.com',
    imWxWsAddr: 'wss://imwxws.wuyushepin.com',
    imRNWsAddr: 'wss://imws.wuyushepin.com',
    imApiAddr: 'https://im.wuyushepin.com/api',
  },
};

interface IEnvState {
  currentEnv: 'test' | 'pre' | 'prod';
  apiHost: string;
  changeEnv: (env: 'test' | 'pre' | 'prod') => void;
  systemInfo?: Taro.getSystemInfoSync.Result;
  windowHeight: number;
  windowWidth: number;
  taroEnv: 'weapp' | 'rn' | 'swan' | 'alipay' | 'h5' | 'tt' | 'quickapp' | 'qq' | 'jd';
  isWeapp: boolean;
  isRN: boolean;
  version: string;
}

const systemInfo = Taro.getSystemInfoSync();

console.log('🚀 ~ env---------:', process.env.SEEK_FISH_ENV, process.env.SEEK_FISH_VERSION);

const envStore = createStore<IEnvState>()(
  persist(
    (set, get) => ({
      currentEnv: process.env.SEEK_FISH_ENV || 'test',
      taroEnv: process.env.TARO_ENV || 'weapp',
      apiHost: HOST_MAP[process.env.SEEK_FISH_ENV || 'test'].api,
      changeEnv: (env: 'test' | 'pre' | 'prod') =>
        set({
          currentEnv: env,
          apiHost: HOST_MAP[env].api,
        }),
      systemInfo,
      windowHeight: systemInfo.windowHeight || 0,
      windowWidth: systemInfo.windowWidth || 0,
      isWeapp: process.env.TARO_ENV === 'weapp',
      isRN: process.env.TARO_ENV === 'rn',
      version: process.env.SEEK_FISH_VERSION!,
    }),
    {
      name: 'env-storage',
      storage: createJSONStorage(() => TaroStorage),
      version: 10,
      skipHydration: true,
    },
  ),
);

export default envStore;
