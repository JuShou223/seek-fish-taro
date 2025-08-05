/*
 * @Author: bruce
 * @Date: 2024-12-12 19:30:30
 * @FilePath: /seek-fish-taro/src/pages/workspace/index.tsx
 * @Description:
 */
import Taro, { useTabItemTap } from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { TabbarHeight, useBottomTabBarHook } from '@/components/base/BottomTabBar/hook';
import SFImage from '@/components/SFImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import request from '@/utils/request';
import SFLayout from '@/layouts';
import { ScrollView, View, Text } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import { hoverOpacity, showHoverOpacity } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import { useUserStore } from '@/store';
import { openXianYu } from '@/pages/workspace/xianyu/constant';
import { TaroStorageSync } from '@/libs/taroStorage';
import { BannerImage, ChannelList, ManagementList } from './constants';

export default function Workspace() {
  useBottomTabBarHook();

  const [noBindChannelKey, setNoBindChannelKey] = useState([] as string[]);

  // tabbarHeight = 83
  const { containerHeight } = useScrollViewHook({ bottomHeight: TabbarHeight });

  const getXianYuBindInfo = async () => {
    const { err, res } = await request.post('member-service/sellerInfo/getCurrentSellerInfo', {});
    if (!err && res) {
      if (!res.xianYuShopName) {
        setNoBindChannelKey([...noBindChannelKey, 'xianyu']);
        TaroStorageSync.setItem('xianYuBind', '0');
      } else {
        TaroStorageSync.setItem('xianYuBind', '1');
      }
    }
  };

  Taro.useDidShow(() => {
    if (useUserStore.getState().isLogin() && openXianYu) {
      getXianYuBindInfo();
    }
  });

  const renderChannel = () => {
    return (
      <View className="flex flex-row items-center justify-between w-full mt-12">
        {ChannelList.map(channel => (
          <View
            key={channel.icon}
            className="relative flex flex-col items-center"
            // {...hoverOpacity}
            {...showHoverOpacity(!!channel.path)}
            onClick={() => {
              if (channel.path) {
                navigateTo({
                  url: noBindChannelKey.includes(channel?.bindKey || '')
                    ? channel.bindPath || channel.path
                    : channel.path,
                });
              } else {
                Taro.showToast({
                  title: '即将上线，敬请期待',
                  icon: 'none',
                });
              }
            }}
          >
            {channel.bindKey && noBindChannelKey.includes(channel.bindKey) && (
              <View
                className="absolute bg-FF4848 px-4 py-2 rounded-14 z-1"
                style={{ top: -3, right: -10, lineHeight: '8px' }}
              >
                <Text className="text-white" style={{ fontSize: 8 }}>
                  未绑定
                </Text>
              </View>
            )}
            <SvgImage name={channel.icon} className="w-36 h-36" />
            <View className="mt-8 font-normal text-12 text-2C2A2D">{channel.name}</View>
          </View>
        ))}
      </View>
    );
  };

  const renderManagement = () => {
    return (
      <View className="flex flex-row flex-wrap items-center justify-between w-full">
        {ManagementList.map((management, index) => (
          <View
            {...hoverOpacity}
            key={management.icon + `_${index}`}
            className="box-border flex flex-col justify-between pt-12 pb-10 mt-16 w-100 h-100 rounded-8 shrink-0 pl-11"
            style={{ backgroundColor: management.backgroundColor }}
            onClick={() => {
              if (management.path) {
                navigateTo({ url: management.path });
              } else {
                Taro.showToast({
                  title: '即将上线，敬请期待',
                  icon: 'none',
                });
              }
            }}
          >
            <SvgImage name={management.icon} className="w-28 h-28" />
            <View className="ml-4 font-semibold text-14 text-2C2A2D">{management.name}</View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SFLayout
      showBottomTabBar
      showNavigation
      navigationOptions={{ title: '工作台', bigTitle: true }}
    >
      <ScrollView style={{ height: containerHeight }} scrollY>
        <View className="box-border flex flex-col items-center w-full px-16">
          {openXianYu && (
            <View>
              <SFImage src={BannerImage} className="mt-16 w-343 h-120" cdnWidth={343} />
              <View className="w-full font-semibold mt-14 text-16 text-2C2A2D">销售渠道</View>
              {renderChannel()}
            </View>
          )}
          <View className="w-full font-semibold mt-14 text-16 text-2C2A2D">进销存管理</View>
          {renderManagement()}
        </View>
      </ScrollView>
    </SFLayout>
  );
}
