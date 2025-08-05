import Taro, { ShareAppMessageObject, ShareAppMessageReturn } from '@tarojs/taro';

export const useShareAppMessage = (
  callback: (payload: ShareAppMessageObject) => ShareAppMessageReturn,
): void => {
  Taro.useShareAppMessage(callback);
};
