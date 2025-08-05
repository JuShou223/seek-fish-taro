/*
 * @Author: bruce
 * @Date: 2024-08-21 21:09:07
 * @FilePath: /seek-fish-taro/src/libs/openim/useGlobalEvent.ts
 * @Description:
 */
import {
  addIMListener,
  removeIMListener,
  CbEvents,
  loginOutOpenIM,
  loginOpenIM,
  getOpenImLoginStatus,
  LoginStatus,
} from '@/libs/openim';
import { emit } from '@/libs/eventBus';
import { useUserStore } from '@/store/user';
import { isRN, isWeapp } from '@/utils/platform';
import { useConversationStore } from '@/store/conversation';
import Taro from '@tarojs/taro';

// 初始化消息相关事件

export function useGlobalEvent() {
  const userStore = useUserStore();
  const getUnReadCountByReq = useConversationStore(state => state.getUnReadCountByReq);
  const getSystemConversationList = useConversationStore(state => state.getSystemConversationList);

  const connectingHandler = () => {
    // console.log('connecting...');
  };
  const connectFailedHandler = (res: unknown) => {
    console.error('connect failed', res);
  };
  const connectSuccessHandler = async () => {
    // console.log('connect success');
    await getUnReadCountByReq();
    await getSystemConversationList({ pageNo: 1, limit: 30, userId: userStore?.userInfo?.userid });
  };

  const newMessagesHandler = (data: any) => {
    console.log('🚀 ~ newMessagesHandler ~ data:', data);
    // 新消息, 通过 messageStore 来进行分发
    if (isWeapp && data?.errCode === 0) {
      emit('receive-new-message', { list: data.data });
    }

    if (isRN && data?.length > 0) {
      emit('receive-new-message', { list: data });
    }
  };

  const OnUserTokenExpired = () => {
    console.log('[IM]: user token 过期');
    onLoginOutOpenIM();
  };

  const OnNewConversation = (data: any) => {
    // 正在输入也会过来
    console.log('🚀 ~ OnNewConversation ~ data:', data);
    // 新消息, 通过 messageStore 来进行分发
    if (isWeapp && data?.errCode === 0) {
      emit('receive-new-conversation', { list: data.data });
    }

    if (isRN && data?.length > 0) {
      emit('receive-new-conversation', { list: data });
    }
  };

  const newMessageHandler = (data: any) => {
    console.log('🚀 ~ newMessageHandler ~ data:', data);
    // 新消息, 通过 messageStore 来进行分发
    if (data?.clientMsgID) {
      emit('receive-new-message', { list: [data] });
    }
  };

  const OnTotalUnreadChangeHandler = async (data: any) => {
    console.log('🚀 ~ onTotalUnreadChangeHandler:', data);
    await getUnReadCountByReq();
  };

  const OnConversationChanged = (data: any) => {
    console.log('🚀 ~ OnConversationChanged:', isRN && data?.length > 0);
    if (isWeapp && data?.errCode === 0) {
      emit('receive-conversation-change', { list: data.data });
    }

    if (isRN && data?.length > 0) {
      emit('receive-conversation-change', { list: data });
    }
  };

  const listeners: { event: CbEvents; handler: (event?: any) => void }[] = [
    { event: CbEvents.OnConnecting, handler: connectingHandler },
    { event: CbEvents.OnConnectFailed, handler: connectFailedHandler },
    { event: CbEvents.OnConnectSuccess, handler: connectSuccessHandler },
    { event: CbEvents.OnRecvNewMessages, handler: newMessagesHandler },
    { event: CbEvents.OnRecvNewMessage, handler: newMessageHandler },
    { event: CbEvents.OnUserTokenExpired, handler: OnUserTokenExpired },
    { event: CbEvents.OnNewConversation, handler: OnNewConversation },
    { event: CbEvents.OnTotalUnreadMessageCountChanged, handler: OnTotalUnreadChangeHandler },
    { event: CbEvents.OnConversationChanged, handler: OnConversationChanged },
  ];

  const setIMListener = () => {
    listeners.forEach(({ event, handler }) => {
      addIMListener(event, handler);
    });
  };

  // 断开连接
  const disposeIMListener = () => {
    console.log('disposeIMListener:');
    listeners.forEach(({ event, handler }) => {
      removeIMListener(event, handler);
    });
  };

  const isUnImLogin = async () => {
    let res;
    // 小程序getOpenImLoginStatus必须登录，否则会报错
    if (isRN) {
      res = await getOpenImLoginStatus();
    }

    return isRN
      ? res !== LoginStatus.Logged
      : useUserStore.getState().websocketStatus === LoginStatus.Logout;
  };

  const loginIM = async () => {
    const isImLogin = (await isUnImLogin()) && useUserStore.getState()?.imUserToken!;
    console.log('🚀 当前登录状态', await isUnImLogin(), useUserStore.getState()?.imUserToken);
    if (isImLogin) {
      setIMListener();
      const res: any = loginOpenIM(
        useUserStore.getState().userInfo?.userid!,
        useUserStore.getState().userInfo?.imUserToken!,
      );
      useUserStore
        .getState()
        .changeWebsocketStatus(!res?.errMsg ? LoginStatus.Logged : LoginStatus.Logout);
    }
  };

  const onLoginOutOpenIM = async () => {
    if (!(await isUnImLogin())) {
      loginOutOpenIM();
      userStore.changeWebsocketStatus(LoginStatus.Logout);
      disposeIMListener();
    }
  };

  return { loginIM, onLoginOutOpenIM };
}
