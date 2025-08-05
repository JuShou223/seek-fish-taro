/*
 * @Author: bruce
 * @Date: 2025-03-26 13:35:18
 * @FilePath: /seek-fish-taro/src/libs/pushService/index.ts
 * @Description:
 */
// 初始化推送服务
const initialize = async (config = {}): Promise<void> => {};

const setupEventListeners = () => {};

// 移除所有监听
const removeAllListeners = (): void => {};

// 获取客户端ID
const getClientId = () => {};

// 获取推送状态
const getPushStatus = () => {};

// 开启推送
const turnOnPush = () => {};

// 关闭推送
const turnOffPush = () => {};

// 绑定用户别名
const bindAlias = (alias: string) => {};

// 解绑用户别名
const unbindAlias = (alias: string) => {};

// 设置标签
const setTags = (tags: string[]) => {};

// 设置角标（仅iOS）
const setBadge = (badge: number) => {};

// 清除角标（仅iOS）
const resetBadge = () => {};

// 清除所有通知
const clearAllNotifications = () => {};

// 销毁实例
const destroy = (): void => {};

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
