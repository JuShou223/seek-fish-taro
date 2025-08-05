/*
 * @Author: bruce
 * @Date: 2024-09-16 15:24:16
 * @FilePath: /seek-fish-taro/src/hooks/usePhonePermisson.ts
 * @Description: 手机权限
 */

import { isIOS } from '@/utils/platform';
import {
  check,
  request,
  openSettings,
  requestNotifications,
  checkNotifications,
  RESULTS,
  PERMISSIONS,
  checkMultiple,
  requestMultiple,
  type NotificationSettings,
  type PermissionStatus,
  type Rationale,
  type Permission,
} from 'react-native-permissions';

export const usePhonePermisson = () => {
  // 检查是否有某种权限
  const onCheck = async permissionsName => {
    const res = await check(permissionsName);
    return res;
  };

  // 检查校验通知权限是否存在
  const checkPhoneNotifications = async () => {
    const res = await checkNotifications();
    return res;
  };

  // 检查图库权限是否存在
  const checkImageLibary = async () => {
    let permission = isIOS()
      ? PERMISSIONS.IOS.PHOTO_LIBRARY
      : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
    const res = await onCheck(permission);
    return res;
  };

  // 检查相机权限是否存在
  const checkCameraLibary = async () => {
    let permission = isIOS() ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;
    const res = await onCheck(permission);
    return res;
  };

  // 校验多个权限
  const onCheckMultiple = async permissions => {
    const res = await checkMultiple(permissions);
    return res;
  };

  // 请求权限
  const onRequestPermission = async (
    permissionsName: Permission,
    rationale?: Rationale | (() => Promise<boolean>),
  ): Promise<PermissionStatus> => {
    const res = await request(permissionsName, rationale);
    return res;
  };

  const onRequestNotifications = async () => {
    // 横幅、声音、标记
    const res = await requestNotifications(['alert', 'sound', 'badge']);
    return res;
  };

  const openPhoneSettings = async () => {
    openSettings();
  };

  return {
    PERMISSIONS,
    RESULTS,
    checkImageLibary,
    checkCameraLibary,
    openSettings,
    openPhoneSettings,
    onCheck,
    onCheckMultiple,
    checkPhoneNotifications,
  };
};
