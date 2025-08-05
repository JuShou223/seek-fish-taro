import React from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';

import classNames from 'classnames';
import { navigateTo } from '@/utils/router';

interface ILoginTipProps {}

const LoginTip: React.FC<ILoginTipProps> = () => {
  const componentClass = classNames(
    'absolute left-0 right-0 bottom-83',
    'h-40 w-screen bg-2C2A2DCC',
    'flex flex-row items-center justify-between',
    'pl-21 pr-16 box-border',
    'z-999',
  );

  const handleLoginClick = () => {
    navigateTo({
      url: '/pages/login/index',
    });
  };

  return (
    <View className={componentClass}>
      <Text className="text-white text-16 font-medium">欢迎登录物鱼</Text>
      <View
        className="flex justify-center items-center h-26 w-56 rounded-4 bg-F8BF82 text-2C2A2D text-16 font-medium"
        onClick={handleLoginClick}
        hoverStyle={{ opacity: 0.7 }}
      >
        登录
      </View>
    </View>
  );
};

export default LoginTip;
