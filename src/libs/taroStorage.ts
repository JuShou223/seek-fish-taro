import Taro from '@tarojs/taro';
import type { StateStorage } from 'zustand/middleware';

/**
 * 创建一个可以使用 await 的定时器函数
 *
 * @param ms - 等待的时间（毫秒）
 * @returns Promise<void> - 在指定时间后解析的 Promise
 */
function wait(ms: number = 5): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms); // 在指定时间后调用 resolve
  });
}

// Taro RN 不支持同步方法, 因此需要自己实现

const STORAGE_KEY = 'RN_FIX_STORE';
let store: Record<string, any> = {};
let storeInit = false;

export const initStorage = async () => {
  if (process.env.TARO_ENV === 'weapp') {
    // 小程序走sync方法
    const res = Taro.getStorageSync(STORAGE_KEY);
    try {
      store = JSON.parse(res);
    } catch (e) {}
  } else {
    try {
      const res = await Taro.getStorage<string>({
        key: STORAGE_KEY,
      });
      if (res.data) {
        store = JSON.parse(res.data);
      }
    } catch (e) {
      console.log('🚀 ~ initStorage ~ e:', e);
    }
  }
  storeInit = true;
};

// const getStorage = async (key: string) => {
//   if (!storeInit) {
//     await wait();
//     return await getStorage(key);
//   }
//   return store[key];
// };

const getStorage = (key: string) => {
  return store[key];
};

const setStorage = (key: string, value: any) => {
  // if (!storeInit) {
  //   await wait();
  //   await setStorage(key, value);
  //   return;
  // }

  store[key] = value;
  if (process.env.TARO_ENV === 'weapp') {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(store));
  } else {
    // await Taro.setStorage({
    //   key: STORAGE_KEY,
    //   data: JSON.stringify(store),
    // });
    Taro.setStorage({
      key: STORAGE_KEY,
      data: JSON.stringify(store),
    })
      .then(res => {})
      .catch(e => {});
  }
};

const removeStorage = (key: string) => {
  // if (!storeInit) {
  //   await wait();
  //   await removeStorage(key);
  //   return;
  // }

  delete store[key];

  process.env.TARO_ENV === 'weapp'
    ? Taro.setStorageSync(STORAGE_KEY, JSON.stringify(store))
    : Taro.setStorage({
        key: STORAGE_KEY,
        data: JSON.stringify(store),
      });
};

export const TaroStorageSync = {
  getItem(key: string) {
    return getStorage(key);
  },
  setItem(key: string, value: any) {
    setStorage(key, value);
  },
  removeItem(key: string) {
    removeStorage(key);
  },
};

export const TaroStorage: StateStorage = {
  async getItem(key: string) {
    return getStorage(key);
  },
  async setItem(key: string, value: any) {
    setStorage(key, value);
  },
  async removeItem(key: string) {
    removeStorage(key);
  },
  // async mergeItem(key: string, value: any) {
  //   setStorage(key, value);
  // },
};
