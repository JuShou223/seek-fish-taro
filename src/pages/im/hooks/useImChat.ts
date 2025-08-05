/*
 * @Author: bruce
 * @Date: 2024-09-10 06:44:32
 * @FilePath: /seek-fish-taro/src/pages/im/hooks/useImChat.ts
 * @Description:
 */
import { useState, useRef } from 'react';
import { useUserStore } from '@/store';
import { useConversationStore } from '@/store/conversation';

enum LoginStatus {
  UNLOGIN = 1, // 未登录
  LOGINING = 2, // 登录中
  LOGINED = 3, // 已登录
}

const limit = 30;

export function useImChat() {
  const offset = useRef(0);
  const conversationStore = useConversationStore();
  const getConversationListByReq = useConversationStore(state => state.getConversationListByReq);
  const getSystemConversationList = useConversationStore(state => state.getSystemConversationList);
  const markOneConversationMessageAsRead = useConversationStore(
    state => state.markOneConversationMessageAsRead,
  );
  const deleteConversationById = useConversationStore(state => state.deleteConversationById);

  const userStore = useUserStore();

  // 销售消息，conversationID,根据第一条消息创建的id，格式如下si_发送者ID_接收者ID
  const isSaleConversation = (conversationID: string) => {
    return !conversationID.includes(`si_${userStore?.userInfo?.userid}_`);
  };

  // 获取历史会话列表
  const onGetConversationListSplit = async () => {
    await getConversationListByReq(offset.current, limit);
    await getSystemConversationList({
      pageNo: offset.current + 1,
      limit,
      userId: userStore?.userInfo?.userid,
    });
  };

  const onScrollToLower = () => {
    if (conversationStore.hasMore) {
      offset.current = (offset.current + 1) * limit;
      onGetConversationListSplit();
    }
  };

  return {
    offset,
    onGetConversationListSplit,
    isSaleConversation,
    onScrollToLower,
    markOneConversationMessageAsRead,
    deleteConversationById,
  };
}
