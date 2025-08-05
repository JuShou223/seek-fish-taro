import { useUserStore } from '@/store';
import Taro from '@tarojs/taro';
import { useEffect } from 'react';

export const useUserStatusHook = () => {
  const userStore = useUserStore();

  useEffect(() => {
    // 判断商户审核状态
    if (
      userStore.userInfo?.applicationStatus === 'pending' ||
      userStore.userInfo?.applicationStatus === 'rejected'
    ) {
      Taro.reLaunch({ url: '/pages/login/review/index' });
    }
  });
};
