/*
 * @Author: bruce
 * @Date: 2024-12-12 19:30:29
 * @FilePath: /seek-fish-taro/src/components/base/BottomTabBar/index.tsx
 * @Description:
 */
import { IGlobalComponent } from '@/types/global';
import { View, Image, Text } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback, useMemo, useState } from 'react';
import SvgImage from '@/components/base/SvgImage';

import { hoverOpacity } from '@/style/tools';
import Taro from '@tarojs/taro';
import { switchTab } from '@/utils/router';
import { useAppStore, useUserStore } from '@/store';
import ImageTabBackground from '@/assets/images/tab-background.png';
import { TabListData } from '@/components/base/BottomTabBar/hook';
import SelectCreateTypePanel from '@/pages/workspace/components/SelectCreateTypePanel';
import { useConversationStore } from '@/store/conversation';
import { useAccountStore } from '@/store/account';

interface IBottomTabBar extends IGlobalComponent {}

const BottomTabBar: React.FC<IBottomTabBar> = () => {
  const className = classNames('w-full h-101 shrink-0', 'absolute bottom-0 left-0 right-0 z-999');

  const accountStore = useAccountStore();
  const { currentTab } = useAppStore();
  const userStore = useUserStore();
  const conversationStore = useConversationStore();
  const [showAddPanel, setShowAddPanel] = useState(false);

  const unreadCount = useConversationStore.getState().unReadCount;

  const handleAddClick = () => {
    if (!useUserStore.getState().isLogin()) {
      // 未登录
      return Taro.navigateTo({ url: '/pages/login/index' });
    }
    // 显示弹窗
    accountStore.checkAccountAndDoAction(valid => {
      if (valid) {
        setShowAddPanel(true);
      }
    }, true);
  };

  const handleAddPanelClose = useCallback(() => {
    setShowAddPanel(false);
  }, []);

  const renderTabItem = (item: (typeof TabListData)[0]) => {
    const active = currentTab === item.id;
    return (
      <View
        {...hoverOpacity}
        onClick={() => {
          if (active) return;
          switchTab({ url: item.pagePath });
        }}
        key={item.id}
        className={classNames('flex flex-col justify-center items-center relative', 'w-74 h-49')}
      >
        <SvgImage name={active ? item.selectedIconName : item.iconName} className="w-26 h-26" />
        <Text
          className={classNames(
            'text-10 leading-15 font-normal',
            active ? 'text-1E40AF' : 'text-6A6A6A',
          )}
        >
          {item.text}
        </Text>
        {unreadCount > 0 && item.id === 2 && (
          <View
            className={classNames(
              'absolute flex flex-row items-center justify-center h-16 bg-F53F3F',
              unreadCount > 99
                ? 'w-28 rounded-20 top-2 right-8'
                : 'w-16 rounded-full top-2 right-16',
            )}
          >
            <Text className="text-white text-10">{unreadCount > 99 ? '99+' : unreadCount}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View className={className}>
      <View className="absolute bottom-0 left-0 right-0 w-full h-111">
        <Image src={ImageTabBackground} className="w-full h-111" />
      </View>

      {/* 渲染底部按钮 */}
      <View
        className={classNames(
          'w-full h-83',
          'absolute bottom-0 left-0 right-0',
          'flex flex-row justify-between items-top',
          'box-border',
        )}
      >
        <View className="flex flex-row w-148 h-49">
          {TabListData.slice(0, 2).map(item => renderTabItem(item))}
        </View>
        <View className="flex flex-row w-148 h-49">
          {TabListData.slice(2, 4).map(item => renderTabItem(item))}
        </View>
        <View
          className="absolute w-60 h-60 -top-15 left-158 right-158"
          {...hoverOpacity}
          onClick={handleAddClick}
        >
          <SvgImage name="svg_tabbar_add" className="w-60 h-60" />
        </View>
      </View>
      <SelectCreateTypePanel isOpened={showAddPanel} onClose={handleAddPanelClose} />
    </View>
  );
};

export default React.memo(BottomTabBar);
