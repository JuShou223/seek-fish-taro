/*
 * @Author: bruce
 * @Date: 2024-08-05 07:00:18
 * @FilePath: /seek-fish-taro/src/libs/openim/type.d.ts
 * @Description:
 */
import type { PicBaseInfo } from 'open-im-sdk';
import type { OfflinePush } from 'open-im-sdk-rn/lib/typescript/types/entity';

export interface ExType {
  checked?: boolean;
  isAppend?: boolean;
  gapTime?: boolean;
  jump?: boolean;
  errCode?: number;
}

export interface IVideInfo {
  videoPath: string;
  duration: number;
  videoType: string;
  snapshotPath: string;
  videoUUID: string;
  videoUrl: string; // 视频下载地址
  videoSize: number;
  snapshotUUID: string;
  snapshotSize: number;
  snapshotUrl: string; // 视频封面图下载地址
  snapshotWidth: number;
  snapshotHeight: number;
  snapShotType: string;
}

export interface ISendMessage {
  recvID: string; // 接收者ID
  groupID?: string; // 群组ID 应该用不到
  text?: string; // 文本消息
  image?: PicBaseInfo; // 图片消息
  imageSourcePath?: string; // 图片在本机的绝对路径，如果没有传空字符即可
  video?: IVideInfo;
  exInfo?: any; // 扩展字段
  offlinePushInfo?: OfflinePush; // 离线消息
}

export interface InitOpenIMParams {}

// 本地历史消息
export interface IAdvancedHistoryMessageParmas {
  lastMinSeq: number; // lastMinSeq 是上一次拉取回调给的值，上下文，第二次拉取需要回传
  count: number; // 一次拉取的数量
  startClientMsgID: string; // 起始的消息 clientMsgID，第一次拉取为""，后续为上一次拉取的最后一条消息的 clientMsgID
  conversationID: string; // 会话 ID
}

// newMessagesListener?: (data: MessageItem[]) => void;

export interface CatchResponse {
  errCode: number;
  errMsg: string;
}

export interface WsResponse {}
