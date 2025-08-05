/*
 * @Author: bruce
 * @Date: 2024-08-12 08:12:13
 * @FilePath: /seek-fish-taro/src/layouts/index.tsx
 * @Description:
 */
import React from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';

import { useUserStore } from '@/store/user';
import envStore from '@/store/env';

import SFNavigation from '@/components/SFNavigation';
import SFToast from '@/components/base/Toast';
import BottomTabBar from '@/components/base/BottomTabBar';
import type { INavigationProps } from '@/components/SFNavigation';
import type { IGlobalComponent } from '@/types/global';
import LoginTip from './components/LoginTip';

interface ILayoutProps extends IGlobalComponent {
  children: React.ReactNode;
  showLoginTips?: boolean;
  showNavigation?: boolean;
  navigationOptions?: INavigationProps;
  bgClass?: string;
  showBottomTabBar?: boolean;
}

const SFLayout: React.FC<ILayoutProps> = ({
  children,
  showLoginTips,
  showNavigation,
  navigationOptions = {},
  className,
  style,
  bgClass = 'bg-white',
  showBottomTabBar = false,
  ...props
}) => {
  const { isRN, isWeapp } = envStore.getState();
  const rootClass = classNames(
    'flex flex-col w-screen',
    {
      'h-full': isRN,
      'h-screen': isWeapp,
    },
    bgClass,
    className,
  );
  const { isLogin } = useUserStore(state => ({
    isLogin: state.isLogin,
  }));

  return (
    <View className={rootClass} style={style}>
      {showNavigation ? <SFNavigation {...navigationOptions} /> : null}

      {children}

      {showBottomTabBar ? <BottomTabBar /> : null}
      {showLoginTips && !isLogin() ? <LoginTip /> : null}
      <SFToast />
    </View>
  );
};

export default SFLayout;
