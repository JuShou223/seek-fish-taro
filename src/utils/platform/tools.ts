import Taro from '@tarojs/taro';

export const getSystemVersion = (): string | number | undefined => {
  const info = Taro.getAppBaseInfo();

  return info.version;
};
