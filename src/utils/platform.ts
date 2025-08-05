/*
 * @Author: bruce
 * @Date: 2025-02-10 10:16:27
 * @FilePath: /seek-fish-taro/src/utils/platform.ts
 * @Description:
 */
import env from '@/store/env';

export const isWeapp = process.env.TARO_ENV === 'weapp';

export const isRN = process.env.TARO_ENV === 'rn';

export const isIOS = () => env.getState().systemInfo?.platform === 'ios';

export const isAndroid = () => env.getState().systemInfo?.platform === 'android';

export const isLocalDev = process.env.NODE_ENV === 'development';

/**
 * 获取平台id IM使用
 * 
 * 枚举值名称	枚举值
iOS	1
Android	2
Windows	3
MacOSX	4
Web	5
MiniProgram	6
Linux	7
AndroidPad	8
iPad	9
 *
 * @return {*}
 */
export const getPlatformId = () => {
  if (isWeapp) {
    return 5;
  }
  if (isRN) {
    if (isIOS()) {
      return 1;
    } else {
      return 2;
    }
  }

  return 5; // 默认当作web
};
