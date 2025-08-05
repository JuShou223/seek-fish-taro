/*
 * @Author: bruce
 * @Date: 2024-08-21 10:51:40
 * @FilePath: /seek-fish-taro/src/utils/tools.ts
 * @Description:
 */
import { TaroStorageSync } from '@/libs/taroStorage';
import { isAndroid, isRN } from '@/utils/platform';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { showError } from '@/utils/toast';
import { uploadFile } from '@/utils/upload';
import Taro from '@tarojs/taro';
import { PERMISSIONS, RESULTS, openSettings, check } from 'react-native-permissions';
import { getSystemVersion } from '@/utils/platform/tools';
import { PAGE_TYPE_ENUM } from '@/pages/order/types';

/**
 * 校验大陆手机号的函数
 *
 * @param phone - 要校验的手机号
 * @returns true 如果手机号格式正确；否则返回 false
 */
export function validatePhoneNumber(phone: string): boolean {
  // 正则表达式：以 1 开头，第二位可以是 3-9 之间的数字，后面跟 9 位数字
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

export function getAccessToken(): string {
  const res = TaroStorageSync.getItem('user-storage');
  if (res) {
    const obj = JSON.parse(res);
    return obj?.state?.accessToken || '';
  }
  return '';
}

// 获取整数和小数
export function getIntAndDecimal(num) {
  if (!num) {
    return [0, '.00'];
  }
  const strNum = num.toString();
  const parts = strNum.split('.');
  return parts.length > 1 ? [parts[0], `.${parts[1]}`] : [parts[0], '.00'];
}

// 字符串所有手机号和纯文本
export function findPhoneNumbersAndClassify(str) {
  const phoneRegex = /(?:\d{1,4}-\d{1,12})|(?:\d{3}-\d{4}-\d{4})|(?:\d{11})/g;
  const parts = str.split(phoneRegex);
  const result: any[] = [];
  let lastIndex = 0;
  let match;
  while ((match = phoneRegex.exec(str)) !== null) {
    const startText = str.substring(lastIndex, match.index);
    if (startText) {
      result.push({ label: startText, type: 'text' });
    }
    result.push({ label: match[0], type: 'phone' });
    lastIndex = match.index + match[0].length;
  }
  const remainingText = str.substring(lastIndex);
  if (remainingText) {
    result.push({ label: remainingText, type: 'text' });
  }
  return result;
}

// 匹配字符串中的数字
export function splitTextByNumber(str) {
  if (!str) return [];
  const numberRegex = /(\d+(?:\.\d+)?)/g;
  const matches = str?.match(numberRegex);
  if (!matches) return [str];
  const number = matches[0];
  const start = str.substring(0, str.indexOf(number));
  const end = str.substring(str.indexOf(number) + number.length);
  if (String(number).length === 1) {
    return [str];
  }
  if (!end) {
    return [start, number];
  } else {
    return [start, number, end];
  }
}

// 根据value求key值
export function getKeyByValue(obj, value) {
  for (let key in obj) {
    if (obj[key] === value) {
      return key;
    }
  }
  return null;
}

// 判断是否是图片
export function isImage(url: string) {
  const extension: any = url?.split('.').pop();
  if (!extension) return false;
  return ['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension?.toLowerCase());
}

/**
 * @description: 获取文件后缀名
 * @return {*}
 * @param {*} filename
 */
export function getFileExtension(filename) {
  const lastDotIndex = filename?.lastIndexOf('.');
  if (lastDotIndex !== -1 && lastDotIndex < filename.length - 1) {
    return filename.substring(lastDotIndex + 1);
  }
  return '';
}

/**
 * @description: 缩放媒体文件
 * @return {*}
 * @param {*} filename
 */
export function scaleMediaFile(fileInfo) {
  console.log('fileInfo:::', fileInfo);
  // 基础宽高
  const baseWidth = 120;
  const baseHeight = 120;
  const { width, height } = fileInfo;
  let targetFileInfo = fileInfo;
  const { windowWidth, windowHeight } = Taro.getSystemInfoSync();
  if (width >= height) {
    targetFileInfo = {
      width: width >= baseWidth ? Math.floor((width * baseHeight) / height) : width,
      height: height >= baseHeight ? baseHeight : height,
    };
  } else if (width < height) {
    targetFileInfo = {
      width: width >= baseWidth ? baseWidth : width,
      height: height >= baseHeight ? Math.floor((baseWidth * height) / width) : height,
    };
  } else {
    targetFileInfo = {
      width: baseWidth,
      height: baseHeight,
    };
  }
  return targetFileInfo;
}

/**
 * @description: 检查安卓图片权限
 * @return {*}
 * @param {*} type 0: 相机 1: 相册
 */
export async function checkImagePermissionAndroid(type: number) {
  if (isRN && isAndroid()) {
    const version = getSystemVersion();
    let checkResult = '';
    // 首先check权限
    if (Number(version) >= 33) {
      // 安卓13及以上版本需要使用新的权限申请方式
      checkResult = await check(
        type === 0 ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES : PERMISSIONS.ANDROID.CAMERA,
      );
    } else {
      checkResult = await check(
        type === 0 ? PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE : PERMISSIONS.ANDROID.CAMERA,
      );
    }

    if (checkResult === RESULTS.GRANTED) {
      return true;
    }
    if (checkResult === RESULTS.BLOCKED) {
      showError(type === 0 ? '请在设置中打开相册权限' : '请在设置中打开相机权限');
      setTimeout(() => {
        openSettings();
      }, 1000);
      return false;
    }
    if (checkResult === RESULTS.UNAVAILABLE) {
      return true;
    }

    console.log('checkResult:::', checkResult);

    return new Promise(resolve => {
      Taro.showModal({
        title: type === 0 ? '请求获取拍照权限' : '请求获取相册权限',
        content:
          `物鱼正在向您请求${type === 0 ? '获取拍照权限、存储权限' : '获取相册权限、存储权限'}，您同意后将允许APP访问${type === 0 ? '相机' : '相册'}，主要用于帮助您完善店铺信息、发布商品、实时聊天等功能`, // 内容
        confirmText: '确定',
        confirmColor: '#007AFF',
        cancelText: '取消',
        success(result) {
          if (result.confirm) {
            resolve(true);
          } else {
            resolve(false);
          }
        },
      });
    });
  }
  return true;
}

export async function _chooseImage(count: number = 1, tapIndex: number) {
  return new Promise<Taro.chooseImage.ImageFile[]>((resolve, reject) => {
    Taro.chooseImage({
      count,
      sizeType: ['original', 'compressed'],
      sourceType: [tapIndex === 0 ? 'camera' : 'album'],
    })
      .then(res => {
        resolve(res.tempFiles);
      })
      .catch(err => {
        console.log('🚀 ~ setTimeout ~ err:', err);
        if (err?.errMsg?.includes('cancel')) {
          return;
        }
        if (err?.errMsg?.includes('denied')) {
          showError(tapIndex === 0 ? '请在设置中打开相册权限' : '请在设置中打开相机权限');
          setTimeout(() => {
            openSettings();
          }, 1000);
        } else {
          showError(err?.errMsg || err?.msg || err?.message || err || '图片上传失败');
        }
        reject(err);
      });
  });
}

export async function _checkImage(files: Taro.chooseImage.ImageFile[]) {
  for (let i = 0; i < files.length; i++) {
    // @ts-ignore
    const size = isRN && isAndroid() ? files[i].filesize : files[i].size;
    if (size > 30 * 1024 * 1024) {
      throw new Error('图片大小不能超过30M');
    }
  }
}

export async function _uploadImage(
  files: Taro.chooseImage.ImageFile[],
  showLoading: boolean = true,
) {
  const list: { url: string; id: number }[] = [];

  if (showLoading) {
    Taro.showLoading();
  }
  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const { url, id } = await uploadFile(file.path);
      list.push({
        url,
        id,
      });
    }
    if (showLoading) {
      Taro.hideLoading();
    }
    return list;
  } catch (e) {
    if (showLoading) {
      Taro.hideLoading();
    }
    throw e;
  }
}

/**
 * @description: 选择图片并上传
 * @return {*}
 * @param {*} count 选择图片数量
 * @param {*} showLoading 是否显示loading
 */
export async function chooseImageAndUpload(
  count: number = 1,
  showLoading: boolean = true,
): Promise<{ url: string; id: number }[]> {
  return new Promise((resolve, reject) => {
    Taro.showActionSheet({
      itemList: ['拍照', '从相册中选择'],
      success: ({ tapIndex }) => {
        setTimeout(async () => {
          try {
            const pass = await checkImagePermissionAndroid(tapIndex);
            if (!pass) {
              reject(new Error('用户拒绝授权'));
              return;
            }
            const files = await _chooseImage(count, tapIndex);
            await _checkImage(files);
            const list = await _uploadImage(files, showLoading);
            resolve(list);
          } catch (e) {
            reject(e);
          }
        }, 500);
      },
    }).catch(e => {
      reject(e);
    });
  });
}

/**
 * @description: 判断小数点位数
 * @return {*}
 * @param {*} num
 */
export function countDecimalPlaces(num) {
  let decimalIndex = num.toString().indexOf('.');
  if (decimalIndex !== -1) {
    return num.toString().length - decimalIndex - 1;
  }
  return 0;
}

/**
 * @description: 格式化OCR识别出的日期
 * @return {*}
 * @param {*} dateStr
 */
export function formatDateNum(dateStr: string) {
  if (!dateStr) {
    return '--';
  }
  if (dateStr.includes('.')) {
    return dateStr.replace(/\./g, '-');
  }
  const year = dateStr.slice(0, 4);
  const month = dateStr.slice(4, 6);
  const day = dateStr.slice(6);
  return `${year}-${month}-${day}`;
}

/**
 * @description: 跳转订单详情页
 * @return {*}
 * @param {PAGE_TYPE_ENUM} pageType
 * @param {*} info
 */
export function jumptoOrderDetailPage(pageType: PAGE_TYPE_ENUM, info) {
  const { orderNo, id, tradeOrderNo } = info;
  let url = '';
  if (pageType === PAGE_TYPE_ENUM.ENTRUST_ORDER) {
    url = `/pages/order/entrusted/detail/index?commissionOrderNo=${orderNo}`;
  } else if (pageType === PAGE_TYPE_ENUM.CONSIGN_ORDER) {
    url = `/pages/order/consign/detail/index?id=${id}`;
  } else {
    url = `/pages/order/detail/index?id=${id}&orderPageType=${pageType}&tradeOrderNo=${tradeOrderNo}`;
  }
  navigateTo({
    url,
  });
}
