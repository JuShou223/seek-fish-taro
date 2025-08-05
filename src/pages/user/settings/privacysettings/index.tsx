/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/settings/privacysettings/index.tsx
 * @Description: 账号安全
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import { usePhonePermisson } from '@/hooks/usePhonePermisson';
import { isIOS } from '@/utils/platform';
import { useEffect, useState } from 'react';
import SvgImage from '@/components/base/SvgImage';

interface IListItem {
  id: number;
  label: string;
  value: number | string;
  hasValue: boolean;
  url: string;
}

export default function Privacysettings() {
  const [statuses, setStatuses] = useState<any>(null);
  const { PERMISSIONS, onCheckMultiple, openSettings } = usePhonePermisson();

  const photoPermission = isIOS()
    ? PERMISSIONS.IOS.PHOTO_LIBRARY
    : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
  const cameraPermission = isIOS() ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;

  const privacysettingsList = [
    {
      id: 1,
      title: '允许访问相册权限',
      desc: '帮助你实现图片和文件的保存和读取',
      permission: photoPermission,
    },
    {
      id: 2,
      title: '允许访问相机权限',
      desc: '进行拍摄，用于聊天拍摄上传等',
      permission: cameraPermission,
    },
  ];

  const getStatus = async () => {
    const res: any = await onCheckMultiple([photoPermission, cameraPermission]);
    console.log('onCheckMultiple res::', res);
    if (res) {
      setStatuses(res);
    }
  };

  const gotoSettingsPage = permission => {
    openSettings();
  };

  useEffect(() => {
    getStatus();
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '隐私设置', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="w-full h-full bg-FAFAFA">
        <View className="box-border w-full px-12 bg-white">
          {privacysettingsList.length > 0 &&
            privacysettingsList.map(item => {
              return (
                <View
                  key={item.id}
                  className="flex flex-row items-center justify-between h-54 border-b-1px"
                  onClick={() => gotoSettingsPage(item.permission)}
                >
                  <View className="flex flex-col">
                    <Text className="font-medium text-2C2A2D text-14">{item.title}</Text>
                    <Text className="mt-4 text-6A6A6A text-10">{item.desc}</Text>
                  </View>
                  <View>
                    <SvgImage name="svg_right-arrow" className="h-12 w-7" />
                  </View>
                </View>
              );
            })}
        </View>
      </View>
    </SFLayout>
  );
}
