/*
 * @Author: bruce
 * @Date: 2024-08-05 07:00:18
 * @FilePath: /seek-fish-taro/src/utils/index.ts
 * @Description:
 */
import Taro from '@tarojs/taro';
import { SelectorQuery } from '@tarojs/taro/types/index';

function delay(delayTime = 25): Promise<void> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve();
    }, delayTime);
  });
}

function uuid(length: number = 8): string {
  const characters = '0123456789abcdef';
  let _uuid = '';
  const sections = [8, 4, 4, 4, 12];
  let currentIndex = 0;

  if (length === 36) {
    for (let section of sections) {
      for (let i = 0; i < section; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        _uuid += characters[randomIndex];
      }
      if (currentIndex < sections.length - 1) {
        _uuid += '-';
      }
      currentIndex++;
    }
  } else {
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      _uuid += characters[randomIndex];
    }
  }

  return _uuid;
}

const ENV = Taro.getEnv();

function delayGetClientRect({ selectorStr, delayTime = 500 }): Promise<any[]> {
  const selector: SelectorQuery = Taro.createSelectorQuery();

  return new Promise(resolve => {
    delay(delayTime).then(() => {
      selector
        .select(selectorStr)
        .boundingClientRect()
        .exec((res: any[]) => {
          resolve(res);
        });
    });
  });
}

let scrollTop = 0;
function handleTouchScroll(flag: any): void {
  if (ENV !== Taro.ENV_TYPE.WEB) {
    return;
  }
  if (flag) {
    scrollTop = document.documentElement.scrollTop;

    // 使body脱离文档流
    document.body.classList.add('at-frozen');

    // 把脱离文档流的body拉上去！否则页面会回到顶部！
    document.body.style.top = `${-scrollTop}px`;
  } else {
    document.body.style.top = '';
    document.body.classList.remove('at-frozen');

    document.documentElement.scrollTop = scrollTop;
  }
}

function isMiniProgram() {
  return Taro.getEnv() === Taro.ENV_TYPE.WEAPP;
}

function isReactNative() {
  return Taro.getEnv() === Taro.ENV_TYPE.RN;
}

function addZero(num) {
  return num < 10 ? `0${num}` : num;
}

/**
 * @description:
 * @return {*}
 * @param {*} milliseconds 毫秒数
 * @param {*} format
 */
function formatTime(milliseconds, format) {
  const date = new Date(milliseconds);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1);
  const day = String(date.getDate());
  const hours = String(date.getHours());
  const minutes = String(date.getMinutes());
  const seconds = String(date.getSeconds());

  if (format === 'hh:mm') {
    return `${addZero(hours)}:${addZero(minutes)}`;
  } else if (format === 'yyyy/mm/dd') {
    return `${year}/${addZero(month)}/${addZero(day)}`;
  } else {
    return `${year}-${addZero(month)}-${addZero(day)} ${addZero(hours)}:${addZero(minutes)}:${addZero(seconds)}`;
  }
}

/**
 * @description:
 * @return {*}
 * @param {*} milliseconds 毫秒数
 */
function formatTimeAgo(milliseconds) {
  const now = new Date().getTime();
  const diff = now - milliseconds;
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes <= 0) {
    return '刚刚';
  } else if (minutes < 60) {
    return `${minutes} 分钟前`;
  } else {
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return formatTime(milliseconds, 'hh:mm');
    } else {
      return formatTime(milliseconds, 'yyyy/mm/dd');
    }
  }
}

export {
  uuid,
  delay,
  delayGetClientRect,
  handleTouchScroll,
  isMiniProgram,
  isReactNative,
  formatTime,
  formatTimeAgo,
};
