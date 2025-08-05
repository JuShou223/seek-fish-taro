/*
 * @Author: bruce
 * @Date: 2025-03-26 13:35:18
 * @FilePath: /seek-fish-taro/src/libs/pushService/usePush.ts
 * @Description:
 */
import { useCallback, useRef } from 'react';
import { isIOS } from '@/utils/platform';
import {
  bindAlias,
  initialize,
  getClientId,
  setTags,
  clearAllNotifications,
  setBadge,
  resetBadge,
} from './index';

export const usePush = () => {
  const isInitialized = useRef(false);

  // 初始化推送服务
  const initPush = async userId => {
    try {
      console.log('[usePush] Starting push initialization...');

      // 初始化个推SDK
      await initialize({ autoRegister: true, debug: __DEV__ });

      // 获取客户端ID (CID)
      const clientId = await getClientId();
      console.log('获取客户端ID (CID)', clientId, userId);

      // 如果有用户ID，绑定用户
      if (userId) {
        console.log('[usePush] Binding user ID to push service:', userId);
        await bindAlias(userId.toString());

        // 设置用户标签
        await setTags(['user']);
      }

      isInitialized.current = true;
      console.log('[usePush] Push service initialized successfully');
    } catch (error) {
      console.error('[usePush] Push initialization failed:', error);
    }
  };

  // 设置用户标签
  const setUserTags = useCallback(async (tags: string[]) => {
    try {
      console.log('[usePush] Setting user tags:', tags);
      await setTags(tags);
    } catch (error) {
      console.error('[usePush] Failed to set user tags:', error);
    }
  }, []);

  const startPushInit = async userId => {
    if (!isInitialized.current) {
      initPush(userId);
    } else if (userId) {
      // 如果已经初始化但用户ID变化，则更新绑定
      (bindAlias(userId.toString()) as any).catch(error => {
        console.error('[usePush] Failed to update user alias:', error);
      });
    }
  };

  // 清除所有通知
  const clearAppAllNotifications = useCallback(async () => {
    try {
      await clearAllNotifications();
    } catch (error) {
      console.error('[usePush] Failed to clear notifications:', error);
    }
  }, []);

  // 设置角标数量（仅iOS）
  const setBadgeCount = useCallback(async (count: number) => {
    try {
      if (isIOS()) {
        await setBadge(count);
      }
    } catch (error) {
      console.error('[usePush] Failed to set badge count:', error);
    }
  }, []);

  // 重置角标（仅iOS）
  const resetIosBadge = useCallback(async () => {
    try {
      if (isIOS()) {
        await resetBadge();
      }
    } catch (error) {
      console.error('[usePush] Failed to reset badge:', error);
    }
  }, []);

  return { startPushInit, setUserTags, clearAppAllNotifications, setBadgeCount, resetIosBadge };
};
