/*
 * @Author: bruce
 * @Date: 2024-08-11 10:39:57
 * @FilePath: /seek-fish-taro/src/pages/user/settings/aboutus/index.tsx
 * @Description:
 */
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { View, Text, Image, Input } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import SFImage from '@/components/SFImage';
import { navigateTo } from '@/utils/router';
import { bottomSafeArea } from '@/utils/screen';
import { defaultAvatar } from '@/pages/user/utils/constant';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { NATIVE_ENV, VERSION_CODE, VERSION_NAME, SEEK_FISH_VERSION } from '@/libs/nativeInfo';
import { isRN } from '@/utils/platform';
import { usePushyHook } from '@/hooks/native';
import KeyValueItem from '../../components/KeyValueItem';
import { defList } from '../article/const';

interface IDefListItem {
  label: string;
  id: string;
  url: string;
}

export default function SettingsAbout() {
  const [list, setList] = useState<IDefListItem[]>([]);
  const [rnVersionName, setRnVersionName] = useState<string>('');

  const { updateInfo, packageVersion, getCurrentVersionInfo } = usePushyHook();

  const { containerHeight } = useScrollViewHook({ bottomHeight: 64 });

  const gotoPage = (item: IDefListItem) => {
    const { url, id } = item;
    navigateTo({
      url: `${url}?id=${item.id}`,
    });
  };

  const initVersion = async () => {
    const { name, description } = await getCurrentVersionInfo();
    if (name) setRnVersionName(name);
  };

  useEffect(() => {
    setList(defList);
    initVersion();
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '关于物鱼', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border relative w-full h-full">
        <View className="w-full" style={{ height: containerHeight }}>
          <View className="flex flex-row items-center justify-center w-full bg-FAFAFA h-162">
            <View className="flex flex-col items-center">
              <SFImage src={defaultAvatar} className="w-44 h-50" cdnWidth={44} />
              <View className="flex flex-row mt-16">
                <Text className="mr-6">物鱼</Text>
                {isRN ? (
                  <Text>
                    {SEEK_FISH_VERSION} [{VERSION_NAME} - {VERSION_CODE} - {NATIVE_ENV}]
                  </Text>
                ) : (
                  <Text>
                    {SEEK_FISH_VERSION} - {NATIVE_ENV}
                  </Text>
                )}
              </View>
              {isRN && NATIVE_ENV !== 'DEBUG' && (rnVersionName || updateInfo?.update) && (
                <View className="flex flex-row items-center justify-center">
                  <Text className="text-12 text-6A6A6A">
                    {rnVersionName ? `T: ${rnVersionName}` : ''}{' '}
                    {updateInfo?.update ? `New: ${updateInfo.name}` : ''}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View className="box-border w-full px-16 bg-white">
            {list.length > 0 &&
              list.map(item => {
                return (
                  <KeyValueItem
                    key={item.id}
                    label={item.label}
                    handleAction={() => gotoPage(item)}
                  />
                );
              })}
          </View>
        </View>
        <View className="w-full text-center ">
          <Text className="w-full text-center">浙ICP备2021016489号-3A</Text>
        </View>
      </View>
    </SFLayout>
  );
}
