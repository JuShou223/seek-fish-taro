/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/im/index.tsx
 * @Description: 所有消息
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import { useAppStore, useUserStore } from '@/store';
import { useEffect, useState, useMemo, useRef, memo } from 'react';
import Taro, { useDidShow, useTabItemTap } from '@tarojs/taro';
import { useGlobalEvent } from '@/libs/openim/useGlobalEvent';
import PurchasePng from '@/assets/tabbar/purchase.png';
import SalePng from '@/assets/tabbar/sale.png';
import { isReactNative, isMiniProgram } from '@/utils/index';
import { navigateTo } from '@/utils/router';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { usePhonePermisson } from '@/hooks/usePhonePermisson';
import { useConversationStore } from '@/store/conversation';
import { useBottomTabBarHook } from '@/components/base/BottomTabBar/hook';
import { useEventBus } from '@/libs/eventBus';
import SvgImage from '@/components/base/SvgImage';
import { isAndroid, isRN } from '@/utils/platform';
import { useImChat } from './hooks/useImChat';
import MessageList from './components/MessageList';

interface ITabItem {
  id: number;
  icon: string;
  label: string;
  isSvg: boolean;
  show: boolean;
}

export default function IM() {
  const [noticeShow, setNoticeShow] = useState(true);

  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook();
  const { RESULTS, openPhoneSettings, checkPhoneNotifications } = usePhonePermisson();
  const clearAllUnReadMessage = useConversationStore(state => state.clearAllUnReadMessage);
  const updateConversationList = useConversationStore(state => state.updateConversationList);
  const getUnReadCountByReq = useConversationStore(state => state.getUnReadCountByReq);
  const getSystemConversationList = useConversationStore(state => state.getSystemConversationList);

  useBottomTabBarHook();

  const { markOneConversationMessageAsRead, deleteConversationById } = useImChat();

  useTabItemTap(options => {
    InitIm();
  });

  useDidShow(async () => {
    if (isRN && isAndroid()) {
      const res: any = await checkPhoneNotifications();
      if (res?.status === RESULTS.GRANTED) {
        setNoticeShow(false);
      }
      useAppStore.getState().setNotifictionStatus(res?.status);
    }
  });

  useGlobalEvent();

  const InitIm = async () => {
    if (!(isRN && isAndroid())) {
      setNoticeShow(false);
    }
    await getUnReadCountByReq();
    if (useAppStore.getState().notifictionStatus === RESULTS.GRANTED) {
      setNoticeShow(false);
    }
  };

  const gotoOpen = async () => {
    await openPhoneSettings();
  };

  const NotifictionItem: React.FC<{}> = memo(() => {
    return (
      <View className="box-border flex flex-row items-center justify-between h-32 py-8 pl-16 pr-10 mx-auto mt-12 w-343 bg-F8BF8233">
        <Text className="text-black text-12">开启消息通知，不错过任何消息。</Text>
        <View className="flex flex-row items-center">
          <View
            className="box-border flex flex-col items-center justify-center font-medium text-black w-68 h-23 bg-F8BF82 rounded-4"
            onClick={() => gotoOpen()}
          >
            <Text className="text-black text-12">去开启</Text>
          </View>
          <View className="ml-10" onClick={() => setNoticeShow(false)}>
            <SvgImage name="svg_goods_create_close-gray" className="w-12 h-12" />
          </View>
        </View>
      </View>
    );
  });

  const renderHeaderRight = () => {
    const handleClear = () => {
      clearAllUnReadMessage();
    };

    return (
      <View
        className="box-border flex flex-row items-center w-18 h-18"
        onClick={() => handleClear()}
      >
        <SvgImage name="svg_chat-broom" className="w-full h-full" />
      </View>
    );
  };

  // 删除会话
  const deletConverSation = data => {
    const { item } = data;
    Taro.showModal({
      title: '提示',
      content: '确定删除当前会话吗?', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      async success(result) {
        if (result.confirm) {
          deleteConversationById(item.conversationID);
        }
      },
    });
  };

  // 将会话设置为已读
  const setMarkIsRead = async data => {
    await markOneConversationMessageAsRead(data.item.conversationID);
  };

  // 统一处理子组件
  const handleRefreshConversation = async data => {
    const { type } = data;
    if (type === 'onDeleteConversationAndDeleteAllMsg') {
      deletConverSation(data);
    } else if (type === 'markConversationMessageAsRead') {
      setMarkIsRead(data);
    }
  };

  useEventBus('receive-new-message', async ({ list }) => {
    const conversationList = useConversationStore.getState().conversationList;
    list.forEach(async item => {
      const { sendID } = item;
      let inx = conversationList.findIndex(conversationItem => conversationItem.userID === sendID);
      if (inx > -1) {
        conversationList[inx].latestMsg = JSON.stringify(item);
        conversationList[inx].unreadCount = conversationList[inx].unreadCount + 1 || 1;
        updateConversationList(conversationList);
      }
    });
  });

  useEventBus('receive-new-conversation', async ({ list }) => {
    const conversationList = useConversationStore.getState().conversationList;
    updateConversationList([...list, ...conversationList]);
  });

  useEventBus('receive-conversation-change', async ({ list }) => {
    const conversationList = useConversationStore.getState().conversationList;
    let index = conversationList.findIndex(item => item.conversationID === list[0]?.conversationID);
    console.log('receive-conversation-chang', index);

    if (index > -1) {
      conversationList.splice(index, 1, list[0]);
      updateConversationList([...conversationList]);
    } else {
      updateConversationList([...list, ...conversationList]);
    }
  });

  useEffect(() => {
    InitIm();
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '消息',  showLeftIcon: true, leftIcon: 'back', rightChildren: renderHeaderRight() }}
    >
      {noticeShow && <NotifictionItem />}
      <MessageList refreshMessageList={handleRefreshConversation} />
    </SFLayout>
  );
}
