import { create, createStore } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';

import { TaroStorage } from '@/libs/taroStorage';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { showError, showSuccess } from '@/utils/toast';
import { emit } from '@/libs/eventBus';
import { useSearchStore } from '@/store/search';
import { navigateTo } from '@/utils/router';
import { useAccountStore } from '@/store/account';
import Sentry from '@/libs/sentry';

export interface IUserInfo {
  username: string;
  userid: number;
  sellId: number;
  accessToken: string;
  imUserToken: string;
  loginTime: number;
  expireTime: number;
  ipaddr: string;
  applicationStatus: 'pending' | 'approved' | 'rejected';
  imTokenExpireTime: number;
  phoneNumber?: number;
  [key: string]: any;
}

export interface IUserState {
  username: string;
  userid: number;
  sellerId: number;
  accessToken: string;
  imUserToken: string;
  websocketStatus: number;
  userInfo?: IUserInfo;
  registerInfo?: IUserInfo;
  isLogin: () => boolean;
  isRegisterSuccess: () => boolean; //  是否通过用户审核
  smsLogin: (phoneNumber: string, verifyCode: string) => Promise<void>;
  register: (phoneNumber: string, verifyCode: string) => Promise<{ err?: any; res?: IUserInfo }>;
  modifyPhone: (phoneNumber: string, verifyCode: string) => Promise<{ err?: any; res?: any }>;
  verifyPhoneNumber: (phoneNumber: string, verifyCode: string) => Promise<{ err?: any; res?: any }>;
  logout: () => Promise<void>;
  initUserInfo: () => Promise<void>;
  checkLogin: () => boolean;
  updateUserInfo: (userInfo: IUserInfo) => void;
  checkApplicationStatus: () => Promise<'waiting' | 'approved' | 'rejected'>;
  changeWebsocketStatus: (status: number) => void;
}

export const useUserStore = create<IUserState>()(
  persist(
    (set, get) => ({
      username: '',
      userid: -1,
      sellerId: -1,
      accessToken: '',
      imUserToken: '',
      userInfo: undefined,
      registerInfo: undefined,
      websocketStatus: 1, // 1-未登录，2-登录中，3-已登录
      isLogin: () => !!get().accessToken,
      isRegisterSuccess: () => get().isLogin() && get().userInfo?.applicationStatus === 'approved',
      updateUserInfo: (userInfo: IUserInfo) => {
        set({
          userInfo: userInfo,
          username: userInfo.username,
          userid: userInfo.userid,
          sellerId: userInfo.sellerId,
          accessToken: userInfo.accessToken,
          imUserToken: userInfo.imUserToken,
        });
      },
      smsLogin: async (phoneNumber: string, verifyCode: string) => {
        const { err, res } = await request.post<IUserInfo>('member-service/users/login', {
          phoneNumber,
          verifyCode,
        });
        if (res) {
          console.log('🚀 ~ smsLogin ~ res:', res.applicationStatus);
          if (res.applicationStatus === null) {
            // 未注册
            showError('用户未注册');
            return;
          }

          set({
            userInfo: res,
            username: res.username,
            userid: res.userid,
            sellerId: res.sellerId,
            accessToken: res.accessToken,
            imUserToken: res.imUserToken,
          });

          // 登录完成 判断用户审核状态
          if (res.applicationStatus === 'pending' || res.applicationStatus === 'rejected') {
            Taro.reLaunch({ url: '/pages/login/review/index' });
          } else if (res.applicationStatus === 'approved') {
            emit('user-login', { isLogin: true });
            // 加载账户信息
            useAccountStore.getState().loadAccountInfo();
            Taro.reLaunch({ url: '/pages/purchase/index' });
          }
        }
      },
      register: async (phoneNumber: string, verifyCode: string) => {
        const { err, res } = await request.post<IUserInfo>('member-service/users/register', {
          phoneNumber,
          verifyCode,
        });
        if (res) {
          console.log('🚀 ~ smsLogin ~ res:', res.applicationStatus);
          set({
            registerInfo: res,
          });

          const { applicationStatus } = res;
          if (applicationStatus === 'pending') {
            get().updateUserInfo(res);
            // 已经注册 待审批 跳转到等待
            Taro.reLaunch({ url: '/pages/login/review/index' });
          } else if (applicationStatus === 'approved') {
            get().updateUserInfo(res);
            // 已经注册 跳转到首页
            showSuccess('用户已注册');
            setTimeout(() => {
              Taro.reLaunch({ url: '/pages/purchase/index' });
            }, 1000);
          } else {
            // 已拒绝 重新走注册流程
          }
          // 注册 走后续逻辑
        }
        return { res, err };
      },
      modifyPhone: async (phoneNumber: string, verifyCode: string) => {
        const { err, res } = await request.post<IUserInfo>(
          'member-service/users/resetPhoneNumber',
          {
            phoneNumber,
            verifyCode,
          },
        );
        return { res, err };
      },
      verifyPhoneNumber: async (phoneNumber: string, verifyCode: string) => {
        const { err, res } = await request.post<IUserInfo>(
          'member-service/users/verifyPhoneNumber',
          {
            phoneNumber,
            verifyCode,
          },
        );
        return { res, err };
      },
      logout: async () => {
        console.log('[SeekFish][User]: 退出登录');
        set({
          userInfo: undefined,
          registerInfo: undefined,
          username: '',
          userid: -1,
          sellerId: -1,
          accessToken: '',
          imUserToken: '',
          websocketStatus: 1,
        });
        emit('user-login', { isLogin: false });
        // 清空搜索记录
        useSearchStore.getState().clearHistory();
        // 跳转到登录页面
        Taro.reLaunch({ url: '/pages/purchase/index' });
      },
      initUserInfo: async () => {
        const { err, res } = await request.post('member-service/sellerInfo/getCurrentSellerInfo');
        if (res) {
          const { applicationStatus } = res;
          if (applicationStatus === 'pending' || applicationStatus === 'rejected') {
            // 跳转到审核页面
            Taro.reLaunch({ url: '/pages/login/review/index' });
          }
          Sentry.setUser({
            id: get().userid,
            username: get().username,
            ip_address: get().userInfo?.ipaddr,
            phoneNumber: get().userInfo?.phoneNumber,
          });
        }

        return res;
      },
      checkLogin: () => {
        if (get().isLogin()) {
          return true;
        }
        // Taro.navigateTo({ url: '/pages/login/index' });
        Taro.reLaunch({ url: '/pages/login/index' });
        return false;
      },
      checkApplicationStatus: async (): Promise<'waiting' | 'approved' | 'rejected'> => {
        const { err, res } = await request.post('member-service/sellerInfo/getCurrentSellerInfo');
        if (res) {
          const { applicationStatus } = res;
          if (applicationStatus === 'pending') {
            // 不处理, 等待审核
          } else if (applicationStatus === 'approved') {
            // 审核通过
            get().updateUserInfo({
              ...get().userInfo!,
              applicationStatus: 'approved',
            });
            showSuccess('审核通过');
            setTimeout(() => {
              Taro.reLaunch({ url: '/pages/purchase/index' });
            }, 1000);
            return 'approved';
          } else if (applicationStatus === 'rejected') {
            // 审核拒绝
            // 显示放弃账号按钮
            return 'rejected';
          }
        }
        return 'waiting';
      },
      changeWebsocketStatus: (status = 1) => set({ websocketStatus: status }),
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => TaroStorage),
      version: 3,
      skipHydration: true,
      partialize: state => ({
        username: state.username,
        userid: state.userid,
        sellerId: state.sellerId,
        accessToken: state.accessToken,
        imUserToken: state.imUserToken,
        userInfo: state.userInfo,
      }),
    },
  ),
);
