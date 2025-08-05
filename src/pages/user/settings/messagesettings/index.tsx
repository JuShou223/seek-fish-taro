/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/settings/messagesettings/index.tsx
 * @Description: 账号安全
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import React, { useEffect, useMemo, useState } from 'react';
import { usePhonePermisson } from '@/hooks/usePhonePermisson';
import SvgImage from '@/components/base/SvgImage';
import { useAppStore } from '@/store';
import { useDidShow } from '@tarojs/taro';
import { isAndroid, isRN } from '@/utils/platform';

export default function MessageSettings() {
  const [opened, setOpened] = useState(false);

  const { RESULTS, openPhoneSettings, checkPhoneNotifications } = usePhonePermisson();
  const notifictionStatus = useAppStore.getState().notifictionStatus;

  useEffect(() => {
    setOpened(notifictionStatus === RESULTS.GRANTED);
  }, [notifictionStatus]);

  const openSettings = async () => {
    await openPhoneSettings();
  };

  useDidShow(async () => {
    // 不知道为啥会崩溃，先这样写
    if (isRN && isAndroid() && !opened) {
      const res: any = await checkPhoneNotifications();
      useAppStore.getState().setNotifictionStatus(res?.status);
      if (res?.status === RESULTS.GRANTED) {
        setOpened(true);
      } else {
        setOpened(false);
      }
    }
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '消息设置', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="w-full h-full bg-FAFAFA">
        <View className="box-border flex flex-row items-center justify-between w-full h-40 px-12 bg-white">
          <Text className="font-medium text-2C2A2D text-14">消息设置</Text>
          <View onClick={() => openSettings()}>
            {!opened && (
              <View className="flex flex-row items-center justify-end">
                <Text className="mr-4 text-007AFF text-14">去开启</Text>
                <View className="mt-4 w-7 h-15">
                  <SvgImage name="svg_right-arrow" className="w-full h-full" />
                </View>
              </View>
            )}
            {opened && (
              <View className="flex flex-row items-center justify-end">
                <Text className="mr-4 text-BDBDBD text-14">已开启</Text>
                <View className="mt-4 w-7 h-15">
                  <SvgImage name="svg_right-arrow" className="w-full h-full" />
                </View>
              </View>
            )}
          </View>
        </View>
        <View className="box-border w-full px-12 mt-8">
          <Text className="text-6A6A6A text-12">
            开后可收到及时接收到商品、订单、物流等消息，如有需要可在手机中系统通知中修改
          </Text>
        </View>
      </View>
    </SFLayout>
  );
}
