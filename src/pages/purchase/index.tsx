/*
 * @Author: bruce
 * @Date: 2024-09-07 20:29:37
 * @FilePath: /seek-fish-taro/src/pages/purchase/index.tsx
 * @Description:
 */
import { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import classNames from 'classnames';
import { navigateTo } from '@/utils/router';
import { useDidShow } from '@tarojs/taro';
import { isIOS, isRN, isAndroid, isWeapp } from '@/utils/platform';

import { useAppStore, useCategoryStore, useUserStore } from '@/store';

import SFLayout from '@/layouts';

import { useImChat } from '@/pages/im/hooks/useImChat';
import { useEventBus } from '@/libs/eventBus';
import { hoverOpacity } from '@/style/tools';
import SFGoodsList from '@/components/SFGoods/SFGoodsList';
import { HomeTopList } from '@/pages/purchase/constant';
import SFImage from '@/components/SFImage';
import { useUserStatusHook } from '@/hooks/useUserStatusHook';
import SvgImage from '@/components/base/SvgImage';
import { useGlobalEvent } from '@/libs/openim/useGlobalEvent';
import { useBottomTabBarHook } from '@/components/base/BottomTabBar/hook';
import { NATIVE_ENV } from '@/libs/nativeInfo';
import { isMiniProgram } from '@/utils';
import { usePhonePermisson } from '@/hooks/usePhonePermisson';
import { usePush } from '@/libs/pushService/usePush';
import TabChange from '@/pages/purchase/components/TabChange';
// import Home from '@/pages/purchase/components/Home';

import CategoryTab from './components/CategoryTab';

const KEY_SHOPPING_CART = 'shopping-cart';

const KEY_DEBUG_ENV = 'debug-env';

export default function Purchase() {
  const categoryId = useCategoryStore(state => state.currentId);
  const [quality, setQuality] = useState(90);
  const { loginIM } = useGlobalEvent();

  const { checkPhoneNotifications, RESULTS } = usePhonePermisson();
  const { startPushInit } = usePush();

  useUserStatusHook();

  useBottomTabBarHook();

  const splitHomeTopList = useMemo(() => {
    return isMiniProgram() ? HomeTopList.slice(1) : HomeTopList;
  }, []);

  const openNotifiction = async () => {
    if (isRN && isAndroid()) {
      const res: any = await checkPhoneNotifications();
      if (res?.status === RESULTS.GRANTED) {
        const userId = useUserStore.getState().userInfo?.userid;
        startPushInit(userId);
      }
      useAppStore.getState().setNotifictionStatus(res?.status);
    }
  };
  useEffect(() => {
    useCategoryStore.getState().initList();
    openNotifiction();
    setTimeout(() => {
      loginIM();
    }, 500);
  }, []);

  useEventBus('user-login', ({ isLogin }) => {
    useCategoryStore.getState().initList();
  });

  useEventBus('network-change', ({ isConnected }) => {
    if (isConnected) {
      // 有网络链接 刷新数据
      useCategoryStore.getState().initList();
      // 刷新顶部数据 触发图片重新加载
      setQuality(91);
    }
  });

  const handleTopClick = (item: (typeof HomeTopList)[number]) => {
    navigateTo({
      url:
        '/pages/home/introduce/index?url=' +
        encodeURIComponent(item.image) +
        '&backType=' +
        item.backType,
    });
  };

  const renderTopBlock = () => {
    return (
      <View className="flex flex-col w-full mt-8">
        <View
          className="box-border flex flex-row items-center justify-end mx-16 border border-solid h-36 w-343 bg-F6F6F6 rounded-4 border-E8E8E8 px-9"
          {...hoverOpacity}
          onClick={() => {
            navigateTo({ url: '/pages/goods/search/index' });
          }}
        >
          <SvgImage name="svg_home_search-black" className="w-20 h-20" />
        </View>
        {/* <ScrollView
          scrollX
          className="box-border w-screen h-70 mt-18"
          showScrollbar={false}
          // @ts-ignore
          showsHorizontalScrollIndicator={false}
        > */}
        <View className="box-border flex flex-row justify-between w-screen h-70 mt-18">
          {splitHomeTopList.map((item, index) => {
            return (
              <View
                {...hoverOpacity}
                onClick={() => handleTopClick(item)}
                className={classNames('w-48 shrink-0 flex flex-col items-center', 'mr-16', {
                  'ml-16': index === 0,
                })}
                key={item.title}
              >
                <SFImage src={item.icon} className="w-48 h-48" cdnWidth={48} quality={quality} />
                <Text className="mt-8 text-10 text-000">{item.title}</Text>
              </View>
            );
          })}
        </View>
        {/* </ScrollView> */}
        <View className="w-screen h-12 mt-18 bg-EFEFEF shrink-0" />
      </View>
    );
  };

  const topSearch = () => {
    return (
      <View
        className="flex flex-row items-center mx-16 h-36 w-300 bg-F6F6F6 rounded-12 border-E8E8E8 px-9"
        style={{ marginLeft: '-10px' }}
        {...hoverOpacity}
        onClick={() => {
          navigateTo({ url: '/pages/goods/search/index' });
        }}
      >
        <SvgImage name="svg_search_gray" className="w-20 h-20" />
        <Text className="ml-10 text-9CA3AF">搜索奢侈品</Text>
      </View>
    );
  };

  const rightIcons: any = [];
  if (NATIVE_ENV !== 'RELEASE') {
    // 非正式环境 添加调试工具
    rightIcons.push({ icon: 'svg_debug_tools', key: KEY_DEBUG_ENV });
  }

  rightIcons.push({ icon: 'svg_chat', key: KEY_SHOPPING_CART });

  return (
    <SFLayout
      showBottomTabBar
      showLoginTips
      showNavigation
      navigationOptions={{
        // title: '首页',
        // bigTitle: true,
        showRightIcon: true,
        rightIcons,
        onRightIconClick(key) {
          console.log('🚀 ~ onRightIconClick ~ key:', key);
          if (key === KEY_SHOPPING_CART) {
            navigateTo({ url: '/pages/im/index' });
          } else if (key === KEY_DEBUG_ENV) {
            navigateTo({ url: '/pages/common/debug/index', needLogin: false });
          }
        },
        children: topSearch(),
      }}
    >
      {/* <Home /> */}
      <TabChange />
      {/*{renderTopBlock()}*/}
      {/*<CategoryTab className="mt-10" onChange={onTabChange} />*/}
      {/*<SFGoodsList categoryId={categoryId} topHeight={46 + 162 + 83} />*/}
      {/*{isWeapp ? (*/}
      {/*  <View className="w-full h-133" style={{ height: '140rpx' }} />*/}
      {/*) : (*/}
      {/*  <View className="w-full h-83" />*/}
      {/*)}*/}
      <View className="w-full h-83" />
    </SFLayout>
  );
}
