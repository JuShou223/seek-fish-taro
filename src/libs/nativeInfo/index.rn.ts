import { NativeModules } from 'react-native';

const AppInfo = NativeModules.AppInfo;

console.log('🚀 ~ AppInfo:', AppInfo, process.env.SEEK_FISH_VERSION);

export const VERSION_NAME: string = AppInfo.VERSION_NAME;
export const VERSION_CODE: number = AppInfo.VERSION_CODE;
export const APPLICATION_ID: string = AppInfo.APPLICATION_ID;
export const NATIVE_ENV: 'DEBUG' | 'STAGING' | 'RELEASE' = AppInfo.NATIVE_ENV;
export const SEEK_FISH_VERSION: string = process.env.SEEK_FISH_VERSION || '';
