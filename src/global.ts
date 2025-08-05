/*
 * @Author: bruce
 * @Date: 2024-08-18 17:04:24
 * @FilePath: /seek-fish-taro/src/global.ts
 * @Description:
 */
import { useEffect } from 'react';
import Taro from '@tarojs/taro';
import { initOpenIM } from '@/libs/openim/index';
import { initStorage } from '@/libs/taroStorage';
import { envStore, useSearchStore, useUserStore } from '@/store';
import { IUserState } from '@/store/user';
// import { initNavigation } from '@/libs/navigation';
import { initWechatSDK } from '@/libs/wechat';
import { showError, showSuccess } from '@/utils/toast';
import { initNetworkListener } from '@/libs/network';
import { isWeapp } from '@/utils/platform';

let isAppFirstShow = false;

const initWithUserInfo = () => {
  const state = useUserStore.getState();
  console.log('🚀 ~ initWithUserInfo ~ state:', state.isLogin());
  if (state.isLogin()) {
    // 已登录
    // 判断商户状态
    if (
      state.userInfo?.applicationStatus === 'pending' ||
      state.userInfo?.applicationStatus === 'rejected'
    ) {
      // 跳转到等待
      Taro.reLaunch({ url: '/pages/login/review/index' });
      return;
    }

    state.initUserInfo();
  }
};

const initStore = async () => {
  await useUserStore.persist.rehydrate();
  await envStore.persist.rehydrate();
  await useSearchStore.persist.rehydrate();
};

export const initInLaunch = async () => {
  // 首先需要等待存储系统初始化完毕
  await initStorage();
  console.log('[SeekFish]: 存储系统全量装载完毕! 🚀');
  await initStore();
  console.log('[SeekFish]: Store 存储恢复完毕! 🚀');

  // 初始化微信SDK
  initWechatSDK();

  // RN监听网络状态
  initNetworkListener(() => {
    console.log('[SeekFish]: 网络连接成功，执行后续初始化');
    // 需要网络连接才能处理的塞这里

    initWithUserInfo();

    initOpenIM();

    // 推送服务已在App组件中初始化
  });

  // if (isWeapp) {
  //   Taro.onAppShow((res: Taro.onAppShow.CallbackResult) => {
  //     console.log('🚀 ~ Taro.onAppShow ~ res:', res);
  //     // useUserStatusHook();
  //     if (!isAppFirstShow) {
  //       isAppFirstShow = true;
  //     } else {
  //       // 不是第一次展示 判断商户审核状态
  //       if (res.path !== 'pages/login/review/index') {
  //         initWithUserInfo();
  //       }
  //     }
  //   });
  // }
};
