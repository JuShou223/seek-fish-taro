/*
 * @Author: bruce
 * @Date: 2024-10-08 22:14:24
 * @FilePath: /seek-fish-taro/src/store/message.ts
 * @Description: 聊天消息
 */
import { create } from 'zustand';
import {
  getAdvancedHistoryMessageList,
  searchLocalMessages,
  type ExMessageItem,
  type MessageItem,
} from '@/libs/openim/index';
import Taro from '@tarojs/taro';
import { useConversationStore } from './conversation';

export enum MessageType {
  TextMessage = 101,
  PictureMessage = 102,
  VoiceMessage = 103,
  VideoMessage = 104,
  FileMessage = 105,
  AtTextMessage = 106,
  MergeMessage = 107,
  CardMessage = 108,
  LocationMessage = 109,
  CustomMessage = 110,
  TypingMessage = 113,
  QuoteMessage = 114,
  FaceMessage = 115,
  FriendAdded = 1201,
  OANotification = 1400,
}

export enum SessionType {
  Single = 1,
  Group = 3,
  WorkingGroup = 3,
  Notification = 4,
}

interface IPreivewItem {
  url: string;
  type: string;
  poster: string;
}

export interface IMessageStore {
  historyMessageList: MessageItem[];
  previewImageList: string[];
  previewMediaList: IPreivewItem[];
  lastMinSeq: number;
  hasMore: boolean;
  getHistoryMessageListByReq: (loadMore?: boolean) => Promise<unknown>;
  pushNewMessage: (message: ExMessageItem) => void;
  updateOneMessage: (message: ExMessageItem, needPush: boolean) => void;
  updatePreviewMediaList: (messageList: MessageItem[], isAdd: boolean) => void;
  updatePreviewImageList: (messageList: MessageItem[], isAdd: boolean) => void;
  clearMessage: () => void;
}

const GET_HISTORY_MESSAGE_COUNT = 100;

export const useMessageStore = create<IMessageStore>((set, get) => ({
  historyMessageList: [],
  previewImageList: [],
  previewMediaList: [],
  hasMore: true,
  pageNo: 1,
  lastMinSeq: 0,
  getHistoryMessageListByReq: async (loadMore = false) => {
    Taro.showLoading();
    const conversationID = useConversationStore.getState().currentConversation?.conversationID;
    if (!conversationID) return;
    try {
      const { searchResultItems } = await searchLocalMessages({
        conversationID,
        keywordList: [],
        keywordListMatchType: 0,
        senderUserIDList: [],
        messageTypeList: [MessageType.PictureMessage, MessageType.VideoMessage],
        searchTimePosition: 0,
        searchTimePeriod: 0,
        pageIndex: 1,
        count: GET_HISTORY_MESSAGE_COUNT,
      });

      console.log('getHistoryMessageListByReq searchResultItems:', searchResultItems);

      if (searchResultItems?.[0]?.messageCount) {
        get().updatePreviewMediaList(searchResultItems[0].messageList, false);
        get().updatePreviewImageList(searchResultItems[0].messageList, false);
      }

      const prevList = [...get().historyMessageList];
      console.log('当前getAdvancedHistoryMessageList data', {
        count: GET_HISTORY_MESSAGE_COUNT,
        lastMinSeq: loadMore ? get().lastMinSeq : 0,
        startClientMsgID: loadMore ? prevList[0]?.clientMsgID : '',
        conversationID,
      });
      const data = await getAdvancedHistoryMessageList({
        count: 20,
        lastMinSeq: loadMore ? get().lastMinSeq : 0,
        startClientMsgID: loadMore ? prevList[0]?.clientMsgID : '',
        conversationID,
      });

      const nextList = [...data.messageList, ...(loadMore ? prevList : [])];
      console.log('nextList:', nextList.length);
      set(() => ({
        lastMinSeq: data.lastMinSeq,
        hasMore: data.messageList.length === GET_HISTORY_MESSAGE_COUNT,
        historyMessageList: nextList,
      }));
      Taro.hideLoading();
    } catch (error) {
      console.error('getHistoryMessageListByReq error', error);
      set(() => ({
        lastMinSeq: 0,
        hasMore: false,
        historyMessageList: [],
      }));
      Taro.hideLoading();
    }
  },
  pushNewMessage: (message: MessageItem) => {
    if (message?.pictureElem || message?.videoElem) {
      get().updatePreviewMediaList([message], true);
      if (message.pictureElem) get().updatePreviewImageList([message], true);
    }
    set(state => ({
      historyMessageList: [...state.historyMessageList, message],
    }));
  },
  updateOneMessage: (message: MessageItem, needPush: boolean = true) => {
    if (needPush) {
      get().pushNewMessage(message);
    }

    const tmpList = [...get().historyMessageList];
    const idx = tmpList.findIndex(msg => msg.clientMsgID === message.clientMsgID);
    if (idx < 0) {
      return;
    }
    tmpList[idx] = { ...tmpList[idx], ...message };
    set(() => ({ historyMessageList: tmpList }));
  },
  updatePreviewMediaList: async (messageList: MessageItem[], isAdd = false) => {
    const newMediaList = messageList.reverse().map(item => {
      const { pictureElem, videoElem } = item;
      return {
        url: pictureElem ? pictureElem?.sourcePicture?.url : videoElem?.videoUrl,
        type: pictureElem ? 'image' : 'video',
        poster: pictureElem ? pictureElem?.sourcePicture?.url : videoElem?.snapshotUrl,
      };
    });
    const prevMediaList = get().previewMediaList;
    set(() => ({
      previewMediaList: isAdd
        ? [...prevMediaList, ...newMediaList]
        : [...newMediaList, ...prevMediaList],
    }));
  },
  updatePreviewImageList: async (messageList: MessageItem[], isAdd = false) => {
    const newPreviewImgList = messageList
      .reverse()
      .map(item => item.pictureElem?.sourcePicture?.url)
      .filter(url => url);
    const prevImageList = get().previewImageList;
    console.log('updatePreviewImageList', prevImageList, newPreviewImgList);
    set(() => ({
      previewImageList: isAdd
        ? [...prevImageList, ...newPreviewImgList]
        : [...newPreviewImgList, ...prevImageList],
    }));
  },
  updateHistoryMessageList: (list: MessageItem[]) => {
    set(() => ({
      historyMessageList: list,
    }));
  },
  clearMessage: () => {
    set(() => ({
      historyMessageList: [],
      previewImageList: [],
      previewMediaList: [],
      hasMore: true,
      pageNo: 1,
      lastMinSeq: 0,
    }));
  },
}));
