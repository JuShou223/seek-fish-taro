/*
 * @Author: bruce
 * @Date: 2024-10-08 22:45:52
 * @FilePath: /seek-fish-taro/src/store/conversation.ts
 * @Description: 聊天会话
 */
import { create } from 'zustand';
import { ConversationItem } from 'open-im-sdk-rn/lib/typescript/types/entity';
import { getOneConversation } from '@/libs/openim/index';
import {
  getConversationListSplit,
  getTotalUnreadMsgCount,
  markConversationMessageAsRead,
  onDeleteConversationAndDeleteAllMsg,
} from '@/libs/openim';
import Taro from '@tarojs/taro';
import request from '@/utils/request';

export type sysConversationItem = {
  id: number;
  userId: number;
  sellerId: number;
  pushContent: string;
  readFlag: string;
  messageType: string;
  createdAt: string;
  updatedAt: string;
};

interface IConversationStore {
  conversationList: ConversationItem[];
  sysConversationList: sysConversationItem[]; // 系统消息
  currentConversation: ConversationItem | undefined;
  hasMore: boolean;
  unReadCount: number;
  getConversationListByReq: (pageNo: number, limit: number) => Promise<void>;
  getSystemConversationList: (options) => Promise<void>;
  getUnReadCountByReq: () => Promise<void>;
  getCurConversation: (sourceID: string, needUpdate?: boolean) => Promise<void>;
  updateCurrentConversation: (conversation?: ConversationItem) => void;
  markOneConversationMessageAsRead: (conversationID: string) => void;
  deleteConversationById: (conversationID: string) => void;
  clearAllUnReadMessage: () => void;
  updateConversationList: (list: ConversationItem[]) => void;
  markSysConversationAsRead: (options) => void;
}

type ConversationListUpdateType = 'delete' | 'update';

export const useConversationStore = create<IConversationStore>()((set, get) => ({
  conversationList: [],
  sysConversationList: [],
  currentConversation: undefined,
  hasMore: true,
  unReadCount: 0,
  getConversationListByReq: async (offset: number = 0, limit: number = 20) => {
    Taro.showLoading();
    try {
      const conversationRes = await getConversationListSplit(offset, limit);
      console.log('conversationRes:', offset, conversationRes);
      if (conversationRes) {
        if (conversationRes.length === 0) set(() => ({ hasMore: false }));
        if (offset === 0) {
          set(() => ({
            hasMore: conversationRes.length === limit,
            conversationList: conversationRes,
          }));
        } else {
          set(() => ({
            hasMore: conversationRes.length === limit,
            conversationList: [...get().conversationList, ...conversationRes],
          }));
        }
      }
      Taro.hideLoading();
    } catch (e) {
      console.error('getConversationListByReq异常', e);
      Taro.hideLoading();
    }

    // Taro.hideLoading();
  },
  getSystemConversationList: async options => {
    const { res, err } = await request.post('member-service/sysPushMessage/page', options);
    const { pageNo: offset } = options;
    if (!err && res.records?.length > 0) {
      let transfrRes = res.records.map(item => {
        return {
          ...item,
          faceURL: '',
          unreadCount: item.readFlag === 'Y' ? 0 : 1,
          showName: '系统消息',
          latestMsg: item.pushContent,
          latestMsgSendTime: item.updatedAt,
          isSys: true,
        };
      });
      console.log('offset:::', offset);
      if (offset === 1) {
        set(() => ({
          unReadCount: get().unReadCount + transfrRes.length,
          sysConversationList: [...transfrRes],
        }));
      } else {
        set(() => ({
          unReadCount: get().unReadCount + transfrRes.length,
          sysConversationList: [...get().sysConversationList, ...transfrRes],
        }));
      }
    }
  },
  getUnReadCountByReq: async () => {
    const res = await getTotalUnreadMsgCount();
    // console.log('未读消息数', res);
    set(() => ({ unReadCount: res }));
  },
  updateUnReadCount: (count: number) => {
    set(() => ({ unReadCount: count }));
  },
  getCurConversation: async (sourceID: string, needUpdate: boolean = true) => {
    const res = await getOneConversation({ sourceID });
    if (res?.conversationID && needUpdate) {
      get().updateCurrentConversation(res);
    }
  },
  updateCurrentConversation: (conversation?: ConversationItem) => {
    if (!conversation) {
      set(() => ({
        currentConversation: undefined,
      }));
      return;
    }

    set(() => ({ currentConversation: { ...conversation } }));
  },
  markOneConversationMessageAsRead: async (conversationID: string) => {
    const res = await markConversationMessageAsRead(conversationID);
    console.log('会话设置成已读', res);
    const list = get().conversationList;
    let inx = list.findIndex(item => item.conversationID === conversationID);
    list[inx].unreadCount = 0;
    set({
      conversationList: list,
    });
    get().getUnReadCountByReq();
  },
  markSysConversationAsRead: async updateOptions => {
    const { res, err } = await request.post('member-service/sysPushMessage/update', updateOptions);
    if (!err) {
      set({
        unReadCount: get().unReadCount - 1 > 0 ? get().unReadCount - 1 : 0,
      });
    }
  },
  // 清除未读
  clearAllUnReadMessage: () => {
    const list = get().conversationList;
    list.forEach(item => {
      const { unreadCount, conversationID } = item;
      if (unreadCount > 0) {
        get().markOneConversationMessageAsRead(conversationID);
      }
    });
    Taro.showToast({
      title: '清除成功',
      icon: 'success',
    });
    set({
      conversationList: [...list],
    });
  },
  // 删除会话及消息
  deleteConversationById: async (conversationID: string) => {
    const res = await onDeleteConversationAndDeleteAllMsg(conversationID);
    const list = get().conversationList;
    let inx = list.findIndex(item => item.conversationID === conversationID);
    list.splice(inx, 1);
    get().updateConversationList(list);
    Taro.showToast({
      title: '删除成功',
      icon: 'success',
    });
  },
  updateConversationList: (list: ConversationItem[]) => {
    set({
      conversationList: [...list],
    });
  },
}));
