import Taro from '@tarojs/taro';
import { create } from 'zustand';

interface IAppState {
  navigationHeight: number;
  statusBarHeight: number;
  currentTab: number;
  notifictionStatus: string;
  updateStatus: (payload: Partial<IAppState>) => void;
  getContainerHeight: () => number;
  setNotifictionStatus: (status: string) => void;
}

export const useAppStore = create<IAppState>()((set, get) => ({
  navigationHeight: 0,
  statusBarHeight: Taro.getSystemInfoSync().statusBarHeight || 0,
  currentTab: 0,
  notifictionStatus: '', // 通知状态
  updateStatus: (payload: Partial<IAppState>) => {
    set(payload);
  },
  getContainerHeight: () => {
    const { navigationHeight } = get();
    const systemInfo = Taro.getSystemInfoSync();
    return systemInfo.windowHeight - navigationHeight;
  },
  setNotifictionStatus: (status: string) => {
    set({ notifictionStatus: status });
  },
}));
