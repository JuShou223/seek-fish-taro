/*
 * @Author: bruce
 * @Date: 2024-08-12 08:12:24
 * @FilePath: /seek-fish-taro/src/pages/im/components/MessageList.tsx
 * @Description:
 */
import React, { useEffect, useMemo, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button, ScrollView } from '@tarojs/components';
import classNames from 'classnames';
import SFSwipeAction from '@/components/SFSwipeAction';
import { useAppStore } from '@/store/app';
import { navigateTo } from '@/utils/router';
import { useConversationStore } from '@/store/conversation';
import type { WsResponse, ConversationItem } from 'open-im-sdk';
import SFListView from '@/components/SFListView';
import MessageItem from './MessageItem';
import { useImChat } from '../hooks/useImChat';

interface IMessageListProps {
  refreshMessageList?: any;
}

const deleteShelfOptions = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];

const MessageList: React.FC<IMessageListProps> = ({ refreshMessageList }) => {
  const { containerHeight } = useAppStore(state => ({
    containerHeight: state.getContainerHeight(),
  }));
  let scrollStyle = {};
  const markSysConversationAsRead = useConversationStore(state => state.markSysConversationAsRead);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(true);
  const conversationStore = useConversationStore();

  const { offset, onGetConversationListSplit, onScrollToLower } = useImChat();

  const conversationList = useMemo(() => {
    return [...conversationStore.sysConversationList, ...conversationStore.conversationList];
  }, [conversationStore.conversationList, conversationStore.sysConversationList]);

  const refreshList = async () => {
    setRefreshing(true);
    setLoaded(false);
    offset.current = 0;
    await onGetConversationListSplit();
    setRefreshing(false);
    setLoaded(true);
  };

  const initMessageList = async () => {
    setLoaded(false);
    await onGetConversationListSplit();
    setLoaded(true);
  };

  useEffect(() => {
    initMessageList();
  }, []);

  if (process.env.TARO_ENV === 'weapp') {
    scrollStyle = { height: containerHeight };
  }

  const handleSetActiveTab = async (value: any, index: number) => {
    if (value.isSys) {
      if (value.readFlag === 'N') {
        markSysConversationAsRead({ readFlag: 'Y', id: value.id });
      }
      navigateTo({ url: `/pages/im/sys/detail/index?id=${value.id}` });
    } else {
      if (value.unreadCount > 0) {
        await refreshMessageList({ type: 'markConversationMessageAsRead', item: value, index });
      }
      navigateTo({ url: `/pages/im/chat/index?receiveId=${value.userID}` });
    }
  };

  const handleDelete = (item, index) => {
    console.log('handleDelete', index);
    refreshMessageList({ type: 'onDeleteConversationAndDeleteAllMsg', item, index });
  };

  const renderItem = ({ item, index }) => {
    return (
      <SFSwipeAction
        key={item.conversationID}
        options={deleteShelfOptions}
        onClick={() => handleDelete(item, index)}
      >
        <MessageItem
          key={item.conversationID}
          conversationItem={item as any}
          onSetActiveTab={data => handleSetActiveTab(data, item)}
        />
      </SFSwipeAction>
    );
  };

  return (
    <View className="w-full">
      <SFListView
        className={classNames('box-border w-full')}
        topHeight={83}
        bottomHeight={46}
        list={conversationList}
        renderItem={renderItem}
        numColumns={1}
        onRefresh={refreshList}
        refreshing={refreshing}
        onEndReached={onScrollToLower}
        hasMore={conversationStore.hasMore}
        loaded={loaded}
        emptyImage="svg_message-empty"
        emptyText="暂无消息"
      />
    </View>
  );
};

export default MessageList;
