/*
 * @Author: bruce
 * @Date: 2024-08-05 07:00:18
 * @FilePath: /seek-fish-taro/src/libs/openim/index.ts
 * @Description:
 */
import { OpenIMSDK, CbEvents, LoginStatus } from 'open-im-sdk';
import type {
  MessageItem,
  ConversationItem,
  PicBaseInfo,
  SessionType,
  SearchLocalParams,
} from 'open-im-sdk';
import { getPlatformId } from '@/utils/platform';
import { uuid } from '@/utils';
import { getFileExtension, scaleMediaFile } from '@/utils/tools';
import { envStore } from '@/store';
import { HOST_MAP } from '@/store/env';
import type {
  ISendMessage,
  InitOpenIMParams,
  IAdvancedHistoryMessageParmas,
  IVideInfo,
  ExType,
} from './type';

type ExMessageItem = MessageItem & ExType;

const OpenIM = new OpenIMSDK();

const initOpenIM = async (params?: InitOpenIMParams) => {
  // 初始化IM
  console.log('[SeekFish]: IM初始化完成');
};

const loginOpenIM = async (userID: number, token: string) => {
  if (!userID || !token) return;
  const env = envStore.getState().currentEnv;
  const currentHost = HOST_MAP[env];
  const res = await OpenIM.login({
    userID: `${userID}`,
    token,
    platformID: getPlatformId(), // 5 小程序
    wsAddr: currentHost.imWxWsAddr,
    apiAddr: currentHost.imApiAddr,
  });
  console.log('小程序 loginOpenIM', res);
  return res;
};

const loginOutOpenIM = async () => {
  console.log('小程序 loginOutOpenIM');
  const res = await OpenIM.logout();
  return res;
};

const getOpenImUserInfo = async () => {
  const _id = uuid(36);
  console.log('🚀 ~ getOpenImUserInfo ~ _id:', _id);
  const res = await OpenIM.getSelfUserInfo(_id);
  console.log('小程序 getSelfUserInfo', res);
  return res;
};

const getOpenImLoginStatus = async () => {
  const res = await OpenIM.getLoginStatus();
  console.log('小程序 getLoginStatus', res);
  return res?.data;
};

const getOpenImLoginUserID = async () => {
  const res = await OpenIM.getLoginUserID();
  console.log('小程序 getLoginUserID', res);
  return res;
};

const getConversationListSplit = async (
  offset: number,
  count: number,
): Promise<ConversationItem[]> => {
  const res = await OpenIM.getConversationListSplit({ offset, count });
  return res.data;
};

// 获取指定会话信息
const getOneConversation = async ({
  sourceID,
}: {
  sourceID: string;
}): Promise<ConversationItem> => {
  const sessionType: SessionType = 1;
  const res = await OpenIM.getOneConversation({ sourceID, sessionType });
  console.log('getOneConversation res', res.data);
  return res.data;
};

// 获取本地消息, 按照时间从新到老
const getAdvancedHistoryMessageList = async (params: IAdvancedHistoryMessageParmas) => {
  const { lastMinSeq = 0, count = 10, startClientMsgID, conversationID } = params;
  const res = await OpenIM.getAdvancedHistoryMessageList(
    {
      lastMinSeq,
      count,
      startClientMsgID,
      conversationID,
    },
    uuid(36),
  );
  return res?.data;
};

const addIMListener = (eventName: CbEvents, handler: (event: any) => void) => {
  console.log('[IM][Listener]:', eventName);
  OpenIM.on(eventName, handler);
};

const removeIMListener = (eventName: CbEvents, handler: (event: any) => void) => {
  OpenIM.off(eventName, handler);
};

const sendMessage = async (params: ISendMessage): Promise<MessageItem> => {
  const { recvID, groupID = '', text, exInfo, offlinePushInfo } = params;

  if (!params.recvID) {
    throw new Error('recvID is required');
  }

  if (!params.text && !exInfo && !params.image && !params.video) {
    throw new Error('text or image is required');
  }

  let message: MessageItem;
  if (text) {
    message = (await OpenIM.createTextMessage(text)).data;
  } else if (exInfo) {
    // 自定义消息
    const { data, extension, description } = exInfo;
    message = (await OpenIM.createCustomMessage({ data, extension, description })).data;
  } else {
    throw new Error('消息类型不支持');
  }

  console.log('🚀 ~ creatMessage ~ res:', message);
  const res = await OpenIM.sendMessage({
    recvID,
    groupID,
    message: { ...message },
    offlinePushInfo,
  });
  console.log('🚀 ~ sendMessage ~ res:', offlinePushInfo, res);
  // 发送成功
  return res.data;
};

// createXXXMessageByURL创建的消息必须通过此接口发送
const sendMessageNotOss = async (params: ISendMessage): Promise<MessageItem> => {
  const { recvID, groupID = '', image, video, offlinePushInfo } = params;

  if (!params.recvID) {
    throw new Error('recvID is required');
  }

  if (!params.text && !params.image && !params.video) {
    throw new Error('text or image is required');
  }

  let message: MessageItem;
  if (image) {
    console.log('image完整信息', image);
    message = (
      await OpenIM.createImageMessageByURL({
        sourcePicture: image,
        bigPicture: image,
        snapshotPicture: { ...image, ...scaleMediaFile(image) },
        sourcePath: '',
      })
    ).data;
  } else if (video) {
    const { width: videoWidth, height: videoHeight } = scaleMediaFile(video);
    console.log('video完整信息', video);
    const {
      videoUrl,
      snapshotUrl,
      videoUUID,
      videoSize,
      snapshotUUID,
      snapshotSize,
      duration,
    }: IVideInfo = video;
    // 视频消息
    message = (
      await OpenIM.createVideoMessageByURL({
        videoPath: '',
        duration,
        videoType: getFileExtension(videoUrl),
        snapshotPath: '',
        videoUUID,
        videoUrl,
        videoSize,
        snapshotUUID,
        snapshotSize,
        snapshotUrl,
        snapshotWidth: videoWidth,
        snapshotHeight: videoHeight,
        snapShotType: getFileExtension(snapshotUrl),
      })
    ).data;
  } else {
    throw new Error('消息类型不支持');
  }

  console.log('🚀 ~ creatMessage ~ res:', message);
  const res = await OpenIM.sendMessageNotOss({
    recvID,
    groupID,
    message: { ...message },
    offlinePushInfo,
  });
  console.log('🚀 ~ sendMessageNotOss ~ res:', res);
  // 发送成功
  return res.data;
};

// 消息设置成已读
const markConversationMessageAsRead = async (conversationID: string) => {
  const res = await OpenIM.markConversationMessageAsRead(conversationID);
  return res.data;
};

// 删除会话及会话的消息
const onDeleteConversationAndDeleteAllMsg = async (conversationID: string) => {
  const res = await OpenIM.deleteConversationAndDeleteAllMsg(conversationID);
  return res?.data;
};

const searchLocalMessages = async (options: SearchLocalParams) => {
  const res = await OpenIM.searchLocalMessages(options);
  return res?.data;
};

// 获取未读消息数
const getTotalUnreadMsgCount = async () => {
  const res = await OpenIM.getTotalUnreadMsgCount();
  return res?.data;
};

export {
  initOpenIM,
  loginOpenIM,
  loginOutOpenIM,
  getOpenImUserInfo,
  getOpenImLoginStatus,
  getOpenImLoginUserID,
  getConversationListSplit,
  getOneConversation,
  getAdvancedHistoryMessageList,
  sendMessage,
  addIMListener,
  removeIMListener,
  markConversationMessageAsRead,
  onDeleteConversationAndDeleteAllMsg,
  searchLocalMessages,
  sendMessageNotOss,
  getTotalUnreadMsgCount,
  // type
  CbEvents,
  MessageItem,
  ConversationItem,
  PicBaseInfo,
  ExMessageItem,
  LoginStatus,
};
