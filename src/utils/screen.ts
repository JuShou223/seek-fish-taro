/*
 * @Author: bruce
 * @Date: 2024-08-21 10:51:40
 * @FilePath: /seek-fish-taro/src/utils/screen.ts
 * @Description:
 */
import Taro from '@tarojs/taro';
import { isAndroid, isIOS, isRN } from './platform';

const systemInfo = Taro.getSystemInfoSync();

/**
 * 获取窗口宽度
 */
export const windowWidth = () => systemInfo.windowWidth || 0;

/**
 * 获取窗口高度
 */
export const windowHeight = () => systemInfo.windowHeight || 0;

/**
 * 获取设备像素比
 */
export const pixelRatio = () => systemInfo.pixelRatio || 1;

/**
 * 底部安全距离，模拟器不准
 */
export const bottomSafeArea = () => {
  const bottom = isRN && isAndroid() ? 0 : systemInfo.safeArea?.bottom || 0;
  if (bottom > 60) {
    return 34;
  }
  return bottom || 0;
};

export const bottomSafeAreaAll = () => {
  const bottom = systemInfo.safeArea?.bottom || 0;
  if (bottom > 60) {
    return 34;
  }
  return bottom || 0;
};

// export const rpx2px = (rpxSize: number): number => {
//   if (rpxSize == null || rpxSize === 0) {
//     return 0;
//   }
//   return Math.round((rpxSize / 750) * windowWidth());
// };

/**
 * rpx 转为物理像素
 * @param {number} rpxSize rpx值
 */
export const px2pix = (pxSize?: number, deviceRatio?: number): number => {
  if (pxSize == undefined || pxSize == null || pxSize === 0) {
    return 0;
  }
  const ratio = deviceRatio || pixelRatio();
  return Math.round((pxSize / 375) * windowWidth() * ratio);
};

/**
 * 物理像素转为rpx
 * @param {number} pixSize 物理像素值
 */
export const pix2px = (pixSize: number): number => {
  if (pixSize == null || pixSize === 0) {
    return 0;
  }
  return Math.round(((pixSize * 1.0) / pixelRatio() / windowWidth()) * 375);
};
