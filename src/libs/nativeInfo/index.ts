import Taro from '@tarojs/taro';

const AppInfo: any = {};

const accountInfo = Taro.getAccountInfoSync();
const miniProgram = accountInfo?.miniProgram;
console.log('🚀 ~ miniProgram:', miniProgram, process.env.SEEK_FISH_VERSION);
const envVersion: 'develop' | 'trial' | 'release' = miniProgram?.envVersion || 'release';

const envMap: Record<string, 'DEBUG' | 'STAGING' | 'RELEASE'> = {
  develop: 'DEBUG',
  trial: 'STAGING',
  release: 'RELEASE',
};

// export const ENVIRONMENT: string = AppInfo.ENVIRONMENT;
export const VERSION_NAME: string = miniProgram?.version || '';
export const VERSION_CODE: number = 1;
export const APPLICATION_ID: string = miniProgram?.appId || '';
export const NATIVE_ENV: 'DEBUG' | 'STAGING' | 'RELEASE' = envMap[envVersion] || 'RELEASE';
export const SEEK_FISH_VERSION: string = process.env.SEEK_FISH_VERSION || '';
