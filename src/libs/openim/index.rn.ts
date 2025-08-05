import OpenIMSDKRN, { OpenIMEmitter } from 'open-im-sdk-rn';
import RNFS from 'react-native-fs';
import { uuid } from '@/utils';
import { getPlatformId } from '@/utils/platform';
import type {
  MessageItem,
  ConversationItem,
  PicBaseInfo,
} from 'open-im-sdk-rn/lib/typescript/types/entity';
import { getFileExtension, scaleMediaFile } from '@/utils/tools';
import { HOST_MAP } from '@/store/env';
import { envStore } from '@/store';
import type {
  ISendMessage,
  InitOpenIMParams,
  IAdvancedHistoryMessageParmas,
  IVideInfo,
  ExType,
} from './type';

enum LoginStatus {
  Logout = 1,
  Logging = 2,
  Logged = 3,
}

type ExMessageItem = MessageItem & ExType;

enum CbEvents {
  OnConnectFailed = 'onConnectFailed',
  OnConnectSuccess = 'onConnectSuccess',
  OnConnecting = 'onConnecting',
  OnKickedOffline = 'onKickedOffline',
  OnSelfInfoUpdated = 'onSelfInfoUpdated',
  OnUserTokenExpired = 'onUserTokenExpired',
  OnProgress = 'onProgress',
  OnRecvNewMessage = 'onRecvNewMessage',
  OnRecvNewMessages = 'onRecvNewMessages',
  OnRecvMessageRevoked = 'onRecvMessageRevoked',
  OnNewRecvMessageRevoked = 'onNewRecvMessageRevoked',
  OnRecvC2CReadReceipt = 'onRecvC2CReadReceipt',
  OnRecvGroupReadReceipt = 'onRecvGroupReadReceipt',
  OnConversationChanged = 'onConversationChanged',
  OnNewConversation = 'onNewConversation',
  OnSyncServerFailed = 'onSyncServerFailed',
  OnSyncServerFinish = 'onSyncServerFinish',
  OnSyncServerStart = 'onSyncServerStart',
  OnTotalUnreadMessageCountChanged = 'onTotalUnreadMessageCountChanged',
  OnBlackAdded = 'onBlackAdded',
  OnBlackDeleted = 'onBlackDeleted',
  OnFriendApplicationAccepted = 'onFriendApplicationAccepted',
  OnFriendApplicationAdded = 'onFriendApplicationAdded',
  OnFriendApplicationDeleted = 'onFriendApplicationDeleted',
  OnFriendApplicationRejected = 'onFriendApplicationRejected',
  OnFriendInfoChanged = 'onFriendInfoChanged',
  OnFriendAdded = 'onFriendAdded',
  OnFriendDeleted = 'onFriendDeleted',
  OnJoinedGroupAdded = 'onJoinedGroupAdded',
  OnJoinedGroupDeleted = 'onJoinedGroupDeleted',
  OnGroupDismissed = 'onGroupDismissed',
  OnGroupMemberAdded = 'onGroupMemberAdded',
  OnGroupMemberDeleted = 'onGroupMemberDeleted',
  OnGroupApplicationAdded = 'onGroupApplicationAdded',
  OnGroupApplicationDeleted = 'onGroupApplicationDeleted',
  OnGroupInfoChanged = 'onGroupInfoChanged',
  OnGroupMemberInfoChanged = 'onGroupMemberInfoChanged',
  OnGroupApplicationAccepted = 'onGroupApplicationAccepted',
  OnGroupApplicationRejected = 'onGroupApplicationRejected',
  UploadComplete = 'uploadComplete',
  OnRecvCustomBusinessMessage = 'onRecvCustomBusinessMessage',
  OnUserStatusChanged = 'onUserStatusChanged',
  OnReceiveNewInvitation = 'onReceiveNewInvitation',
  OnInviteeAccepted = 'onInviteeAccepted',
  OnInviteeRejected = 'onInviteeRejected',
  OnInvitationCancelled = 'onInvitationCancelled',
  OnHangUp = 'onHangUp',
  OnInvitationTimeout = 'onInvitationTimeout',
  OnInviteeAcceptedByOtherDevice = 'onInviteeAcceptedByOtherDevice',
  OnInviteeRejectedByOtherDevice = 'onInviteeRejectedByOtherDevice',
  OnStreamChange = 'onStreamChange',
  OnRoomParticipantConnected = 'onRoomParticipantConnected',
  OnRoomParticipantDisconnected = 'onRoomParticipantDisconnected',
  OnReceiveCustomSignal = 'onReceiveCustomSignal',
}

const chatOperationID = uuid(36);
console.log('🚀 ~ chatOperationID:', chatOperationID);

const initOpenIM = (params: InitOpenIMParams): Promise<void> => {
  console.log('🚀 ~ initOpenIM ~ in RN-------');
  return new Promise((resolve, reject) => {
    try {
      // 确保目录存在
      RNFS.mkdir(RNFS.DocumentDirectoryPath + '/tmp').catch(dirErr => {
        console.log('创建目录失败，可能目录已存在', dirErr);
      });

      const env = envStore.getState().currentEnv;
      const currentHost = HOST_MAP[env];

      // 确保 OpenIMSDKRN 和 initSDK 函数存在
      if (!OpenIMSDKRN || typeof OpenIMSDKRN.initSDK !== 'function') {
        console.error('OpenIMSDKRN 或 initSDK 方法不可用');
        resolve(); // 即使初始化失败也继续执行，不要让应用崩溃
        return;
      }

      // 使用类型断言来解决类型不匹配问题
      const initOptions = {
        platformID: getPlatformId(),
        wsAddr: currentHost.imRNWsAddr,
        apiAddr: currentHost.imApiAddr,
        dataDir: RNFS.DocumentDirectoryPath + '/tmp',
        logLevel: 5,
        isLogStandardOutput: true,
      } as any; // 使用 any 类型断言

      OpenIMSDKRN.initSDK(initOptions, chatOperationID)
        .then((res: any) => {
          console.log('[IM][RN] initOpenIM: ', res);
          resolve(res);
        })
        .catch(e => {
          console.log('IM初始化失败，但不会中断应用：', e);
          resolve(); // 即使初始化失败也继续执行，不要让应用崩溃
        });
    } catch (error) {
      console.error('IM初始化过程出现异常:', error);
      resolve(); // 即使发生异常也继续执行，不要让应用崩溃
    }
  });
};

const getLoginStatus = async () => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getLoginStatus !== 'function') {
      console.error('OpenIMSDKRN 或 getLoginStatus 方法不可用');
      return LoginStatus.Logout; // 默认返回登出状态
    }
    const res = await OpenIMSDKRN.getLoginStatus(chatOperationID);
    console.log('🚀 ~ getLoginStatus 登录状态，1：未登录 2：登录中 3：已登录 : => ', res);
    try {
      if (typeof OpenIMSDKRN.getSelfUserInfo === 'function') {
        const _res = await OpenIMSDKRN.getSelfUserInfo(chatOperationID);
        console.log('🚀 ~ getLoginStatus ~ _res:', _res);
      }
    } catch (e) {
      console.log('🚀 ~ getLoginStatus ~ e:', e);
    }
    return res;
  } catch (error) {
    console.error('获取登录状态失败:', error);
    return LoginStatus.Logout; // 默认返回登出状态
  }
};

const loginOpenIM = async (userID: number, token: string) => {
  try {
    if (!userID || !token) return;
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.login !== 'function') {
      console.error('OpenIMSDKRN 或 login 方法不可用');
      return;
    }
    const options = {
      userID: `${userID}`,
      token: token,
    };
    const res = await OpenIMSDKRN.login(options, chatOperationID);
    console.log('RN loginOpenIM', res);
    return res;
  } catch (e) {
    console.log('RN登录失败', e);
  }
};

const loginOutOpenIM = async () => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.logout !== 'function') {
      console.error('OpenIMSDKRN 或 logout 方法不可用');
      return;
    }
    const res = await OpenIMSDKRN.logout(chatOperationID);
    console.log('RN loginOutOpenIM', res);
    return res;
  } catch (error) {
    console.error('登出失败:', error);
  }
};

const getOpenImUserInfo = async () => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getSelfUserInfo !== 'function') {
      console.error('OpenIMSDKRN 或 getSelfUserInfo 方法不可用');
      return null;
    }
    const res = await OpenIMSDKRN.getSelfUserInfo(chatOperationID);
    console.log('RN getOpenImUserInfo', res);
    return res;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
};

const getOpenImLoginStatus = async () => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getLoginStatus !== 'function') {
      console.error('OpenIMSDKRN 或 getLoginStatus 方法不可用');
      return LoginStatus.Logout;
    }
    const res = await OpenIMSDKRN.getLoginStatus(chatOperationID);
    return res;
  } catch (error) {
    console.error('获取登录状态失败:', error);
    return LoginStatus.Logout;
  }
};

const getOpenImLoginUserID = async () => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getLoginUserID !== 'function') {
      console.error('OpenIMSDKRN 或 getLoginUserID 方法不可用');
      return null;
    }
    const res = await OpenIMSDKRN.getLoginUserID(chatOperationID);
    console.log('RN getLoginUserID', res);
    return res;
  } catch (error) {
    console.error('获取登录用户ID失败:', error);
    return null;
  }
};

// 获取会话列表
const getConversationListSplit = async (
  offset: number,
  count: number,
): Promise<ConversationItem[]> => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getConversationListSplit !== 'function') {
      console.error('OpenIMSDKRN 或 getConversationListSplit 方法不可用');
      return [];
    }
    const res = await OpenIMSDKRN.getConversationListSplit({ offset, count }, chatOperationID);
    return res;
  } catch (error) {
    console.error('获取会话列表失败:', error);
    return [];
  }
};

// 获取本地消息, 按照时间从新到老
const getAdvancedHistoryMessageList = async (params: IAdvancedHistoryMessageParmas) => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getAdvancedHistoryMessageList !== 'function') {
      console.error('OpenIMSDKRN 或 getAdvancedHistoryMessageList 方法不可用');
      return { messageList: [], lastMinSeq: 0 };
    }
    const { lastMinSeq, count, startClientMsgID, conversationID } = params;

    // 使用类型断言解决参数类型不匹配问题
    const historyParams = {
      lastMinSeq,
      count,
      startClientMsgID,
      conversationID,
    } as any; // 使用 any 类型断言

    const res = await OpenIMSDKRN.getAdvancedHistoryMessageList(historyParams, chatOperationID);
    return res;
  } catch (error) {
    console.error('获取消息历史失败:', error);
    return { messageList: [], lastMinSeq: 0 };
  }
};

const addIMListener = (eventName: CbEvents, handler: (event: any) => void) => {
  try {
    console.log('[IM][Listener]:', eventName);
    if (!OpenIMEmitter) {
      console.error('OpenIMEmitter 不可用');
      return;
    }
    OpenIMEmitter.addListener(eventName, handler);
  } catch (error) {
    console.error('添加IM监听器失败:', error);
  }
};

const removeIMListener = (eventName: CbEvents, handler: (event: any) => void) => {
  try {
    if (!OpenIMEmitter) {
      console.error('OpenIMEmitter 不可用');
      return;
    }
    OpenIMEmitter.removeAllListeners(eventName);
  } catch (error) {
    console.error('移除IM监听器失败:', error);
  }
};

const sendMessage = async (params: ISendMessage): Promise<MessageItem> => {
  try {
    const { recvID = '', groupID = '', text, exInfo, offlinePushInfo } = params;

    if (!params.recvID) {
      throw new Error('recvID is required');
    }

    if (!params.text && !exInfo && !params.image) {
      throw new Error('text or image is required');
    }

    if (!OpenIMSDKRN) {
      console.error('OpenIMSDKRN 不可用');
      throw new Error('IM SDK 不可用');
    }

    let message: MessageItem;
    const _uuid = chatOperationID;
    if (text) {
      if (typeof OpenIMSDKRN.createTextMessage !== 'function') {
        console.error('createTextMessage 方法不可用');
        throw new Error('创建文本消息方法不可用');
      }
      message = await OpenIMSDKRN.createTextMessage(text, _uuid);
      console.log('🚀 ~ sendMessage ~ message:', typeof message);
    } else if (exInfo) {
      // 自定义消息
      if (typeof OpenIMSDKRN.createCustomMessage !== 'function') {
        console.error('createCustomMessage 方法不可用');
        throw new Error('创建自定义消息方法不可用');
      }
      const { data, extension, description } = exInfo;
      message = await OpenIMSDKRN.createCustomMessage(
        { data, extension, description },
        chatOperationID,
      );
    } else {
      throw new Error('消息类型不支持');
    }

    if (typeof OpenIMSDKRN.sendMessage !== 'function') {
      console.error('sendMessage 方法不可用');
      throw new Error('发送消息方法不可用');
    }

    const options = {
      recvID,
      groupID,
      message: message,
      offlinePushInfo,
    };

    const res = await OpenIMSDKRN.sendMessage(options, chatOperationID);
    console.log('🚀 ~ sendMessage ~ res2:', res, options);
    // 发送成功
    return res;
  } catch (error) {
    console.error('发送消息失败:', error);
    throw error; // 重新抛出异常，因为调用者需要处理失败情况
  }
};

// createXXXMessageByURL创建的消息必须通过此接口发送
const sendMessageNotOss = async (params: ISendMessage): Promise<MessageItem> => {
  try {
    const { recvID = '', groupID = '', image, video, offlinePushInfo } = params;

    if (!params.recvID) {
      throw new Error('recvID is required');
    }

    if (!params.text && !params.image && !params.video) {
      throw new Error('text or image is required');
    }

    if (!OpenIMSDKRN) {
      console.error('OpenIMSDKRN 不可用');
      throw new Error('IM SDK 不可用');
    }

    let message: MessageItem;
    const _uuid = chatOperationID;
    if (image) {
      if (typeof OpenIMSDKRN.createImageMessageByURL !== 'function') {
        console.error('createImageMessageByURL 方法不可用');
        throw new Error('创建图片消息方法不可用');
      }
      console.log('当前完整image', image);
      message = await OpenIMSDKRN.createImageMessageByURL(
        {
          sourcePicture: image,
          bigPicture: image,
          snapshotPicture: { ...image, ...scaleMediaFile(image) },
          sourcePath: '',
        },
        _uuid,
      );
      console.log('这里肯定没执行', message);
    } else if (video) {
      if (typeof OpenIMSDKRN.createVideoMessageByURL !== 'function') {
        console.error('createVideoMessageByURL 方法不可用');
        throw new Error('创建视频消息方法不可用');
      }
      const { width: videoWidth, height: videoHeight } = scaleMediaFile(video);
      const {
        videoUrl,
        snapshotUrl,
        videoUUID,
        videoSize,
        snapshotUUID,
        snapshotSize,
        snapshotWidth,
        snapshotHeight,
      }: IVideInfo = video;
      // 视频消息
      message = await OpenIMSDKRN.createVideoMessageByURL(
        {
          videoPath: '',
          duration: 0,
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
        },
        chatOperationID,
      );
    } else {
      throw new Error('消息类型不支持');
    }

    if (typeof OpenIMSDKRN.sendMessageNotOss !== 'function') {
      console.error('sendMessageNotOss 方法不可用');
      throw new Error('发送消息方法不可用');
    }

    console.log('🚀 ~ sendMessageNotOss ~ message1:', JSON.stringify(message));
    const options = {
      recvID,
      groupID,
      message: message,
      offlinePushInfo,
    };

    const res = await OpenIMSDKRN.sendMessageNotOss(options, chatOperationID);
    console.log('🚀 ~ sendMessageNotOss ~ res2:', res, options);
    return res;
  } catch (error) {
    console.error('发送非OSS消息失败:', error);
    throw error; // 重新抛出异常，因为调用者需要处理失败情况
  }
};

// 获取指定会话信息
const getOneConversation = async ({
  sourceID,
}: {
  sourceID: string;
}): Promise<ConversationItem> => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getOneConversation !== 'function') {
      console.error('OpenIMSDKRN 或 getOneConversation 方法不可用');
      return {} as ConversationItem;
    }
    const sessionType = 1;
    const res = await OpenIMSDKRN.getOneConversation({ sourceID, sessionType }, chatOperationID);
    return res;
  } catch (error) {
    console.error('获取会话信息失败:', error);
    return {} as ConversationItem;
  }
};

// 消息设置成已读
const markConversationMessageAsRead = async (conversationID: string) => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.markConversationMessageAsRead !== 'function') {
      console.error('OpenIMSDKRN 或 markConversationMessageAsRead 方法不可用');
      return false;
    }
    const res = await OpenIMSDKRN.markConversationMessageAsRead(conversationID, chatOperationID);
    return res;
  } catch (error) {
    console.error('标记消息已读失败:', error);
    return false;
  }
};

// 删除会话及会话的消息
const onDeleteConversationAndDeleteAllMsg = async (conversationID: string) => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.deleteConversationAndDeleteAllMsg !== 'function') {
      console.error('OpenIMSDKRN 或 deleteConversationAndDeleteAllMsg 方法不可用');
      return false;
    }
    const res = await OpenIMSDKRN.deleteConversationAndDeleteAllMsg(
      conversationID,
      chatOperationID,
    );
    return res;
  } catch (error) {
    console.error('删除会话失败:', error);
    return false;
  }
};

// 查询本地消息
const searchLocalMessages = async options => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.searchLocalMessages !== 'function') {
      console.error('OpenIMSDKRN 或 searchLocalMessages 方法不可用');
      return { total: 0, searchResultItems: [] };
    }
    const res = await OpenIMSDKRN.searchLocalMessages(options, chatOperationID);
    return res;
  } catch (error) {
    console.error('搜索本地消息失败:', error);
    return { total: 0, searchResultItems: [] };
  }
};

// 获取未读消息数
const getTotalUnreadMsgCount = async () => {
  try {
    if (!OpenIMSDKRN || typeof OpenIMSDKRN.getTotalUnreadMsgCount !== 'function') {
      console.error('OpenIMSDKRN 或 getTotalUnreadMsgCount 方法不可用');
      return '0';
    }
    const res = await OpenIMSDKRN.getTotalUnreadMsgCount(chatOperationID);
    return res;
  } catch (error) {
    console.error('获取未读消息数失败:', error);
    return '0';
  }
};

export {
  initOpenIM,
  loginOpenIM,
  loginOutOpenIM,
  getOpenImUserInfo,
  getOpenImLoginStatus,
  getOpenImLoginUserID,
  getConversationListSplit,
  getAdvancedHistoryMessageList,
  sendMessage,
  getOneConversation,
  markConversationMessageAsRead,
  onDeleteConversationAndDeleteAllMsg,
  searchLocalMessages,
  sendMessageNotOss,
  getTotalUnreadMsgCount,
  MessageItem,
  addIMListener,
  removeIMListener,
  CbEvents,
  ConversationItem,
  PicBaseInfo,
  ExMessageItem,
  LoginStatus,
};
