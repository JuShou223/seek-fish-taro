/*
 * @Author: bruce
 * @Date: 2025-03-26 13:35:18
 * @FilePath: /seek-fish-taro/src/libs/pushService/index.rn.ts
 * @Description:
 */
import { isIOS } from '@/utils/platform';
import { NativeModules, NativeEventEmitter, NativeAppEventEmitter } from 'react-native';

const { GetuiModule } = NativeModules;
console.log('所有个推方法:', Object.keys(GetuiModule));

// 检查 GetuiModule 是否存在
if (!GetuiModule) {
  console.error(
    'GetuiModule is not available. Please check if react-native-getui is properly linked.',
  );
}

export interface PushMessage {
  messageId: string;
  title?: string;
  content?: string;
  payload?: any;
}

export interface PushConfig {
  // 是否自动注册推送（默认true）
  autoRegister?: boolean;
  // 是否开启调试日志（默认false）
  debug?: boolean;
}

let receiveRemoteNotificationSub: any;
let clickRemoteNotificationSub: any;
// 初始化推送服务
const initialize = async (config: PushConfig = {}): Promise<void> => {
  try {
    // 检查 GetuiModule 是否可用
    if (!GetuiModule) {
      throw new Error('GetuiModule is not available');
    }

    if (config.debug) {
      console.log('[PushManager] Debug mode enabled');
    }

    // 检查推送状态
    const status = await getPushStatus();
    console.log('[PushManager] Push status:', status);

    // 添加事件监听
    setupEventListeners();

    await turnOnPush();

    console.log('[PushManager] Push service initialized successfully');
  } catch (error) {
    console.error('[PushManager] Push initialization failed:', error);
    throw error;
  }
};

const setupEventListeners = () => {
  // 清除之前的监听
  removeAllListeners();

  receiveRemoteNotificationSub = NativeAppEventEmitter.addListener(
    'receiveRemoteNotification',
    notification => {
      //消息类型分为 cmd 和 payload 透传消息，cmd 消息体格式为 json 字符串，payload 消息体格式为 json 对象
      switch (notification.type) {
        case 'cid':
          console.log('初始化获取到cid', JSON.stringify(notification));
          break;
        case 'cmd':
          console.log('cmd 消息通知', JSON.stringify(notification));
          break;
        case 'payload':
          console.log('payload 消息通知', JSON.stringify(notification));
          break;
        //新增回调通知到达，点击回调
        case 'notificationArrived':
          console.log('notificationArrived 通知到达', JSON.stringify(notification));
          break;
        case 'notificationClicked':
          console.log('notificationArrived 通知点击', JSON.stringify(notification));
          break;
        default:
        // ios 消息通知
        case 'apns':
          console.log('APNs 消息通知', JSON.stringify(notification));
          break;
      }
    },
  );

  // 建议和上述的监听分开，因为点击通知和通知到达是两个不同的回调
  clickRemoteNotificationSub = NativeAppEventEmitter.addListener(
    'clickRemoteNotification',
    notification => {
      console.log('点击通知', JSON.stringify(notification));
    },
  );
};

// 移除所有监听
const removeAllListeners = (): void => {
  if (receiveRemoteNotificationSub) {
    receiveRemoteNotificationSub.remove();
    receiveRemoteNotificationSub = null;
  }

  if (clickRemoteNotificationSub) {
    clickRemoteNotificationSub.remove();
    clickRemoteNotificationSub = null;
  }
};

// 获取客户端ID
const getClientId = (): Promise<string> => {
  try {
    if (!GetuiModule) {
      throw new Error('GetuiModule is not available');
    }

    return new Promise((resolve, reject) => {
      GetuiModule.clientId((clientId: string) => {
        console.log('[PushManager] Got client ID:', clientId);
        resolve(clientId);
      });
    });
  } catch (error) {
    console.error('[PushManager] Failed to get clientId:', error);
    throw error;
  }
};

// 获取推送状态
const getPushStatus = (): Promise<string> => {
  try {
    return new Promise((resolve, reject) => {
      GetuiModule.status((status: string) => {
        resolve(status);
      });
    });
  } catch (error) {
    console.error('[PushManager] Failed to get push status:', error);
    throw error;
  }
};

// 开启推送
const turnOnPush = () => {
  try {
    GetuiModule.turnOnPush();
  } catch (error) {
    console.error('[PushManager] Failed to turn on push:', error);
    throw error;
  }
};

// 关闭推送
const turnOffPush = () => {
  try {
    GetuiModule.turnOffPush();
  } catch (error) {
    console.error('[PushManager] Failed to turn off push:', error);
    throw error;
  }
};

// 绑定用户别名
const bindAlias = (alias: string) => {
  try {
    console.log('[PushManager] Binding alias:', alias);
    GetuiModule.bindAlias(alias.toString(), 'wuyu');
  } catch (error) {
    console.error('[PushManager] Failed to bind alias:', error);
    throw error;
  }
};

// 解绑用户别名
const unbindAlias = (alias: string) => {
  try {
    console.log('[PushManager] Unbinding alias:', alias);
    GetuiModule.unbindAlias(alias.toString(), 'wuyu');
  } catch (error) {
    console.error('[PushManager] Failed to unbind alias:', error);
    throw error;
  }
};

// 设置标签
const setTags = (tags: string[]) => {
  try {
    console.log('[PushManager] Setting tags:', tags);
    GetuiModule.setTag(tags);
  } catch (error) {
    console.error('[PushManager] Failed to set tags:', error);
    throw error;
  }
};

// 设置角标（仅iOS）
const setBadge = (badge: number) => {
  if (isIOS()) {
    try {
      GetuiModule.setBadge(badge);
    } catch (error) {
      console.error('[PushManager] Failed to set badge:', error);
      throw error;
    }
  }
};

// 清除角标（仅iOS）
const resetBadge = () => {
  if (isIOS()) {
    try {
      GetuiModule.resetBadge();
    } catch (error) {
      console.error('[PushManager] Failed to reset badge:', error);
      throw error;
    }
  }
};

// 清除所有通知
const clearAllNotifications = () => {
  try {
    GetuiModule.clearAllNotificationForNotificationBar();
  } catch (error) {
    console.error('[PushManager] Failed to clear notifications:', error);
    throw error;
  }
};

// 销毁实例
const destroy = (): void => {
  removeAllListeners();
  GetuiModule.destroy();
};

export {
  initialize,
  setupEventListeners,
  getClientId,
  getPushStatus,
  turnOnPush,
  turnOffPush,
  bindAlias,
  unbindAlias,
  setTags,
  setBadge,
  resetBadge,
  clearAllNotifications,
  destroy,
};
