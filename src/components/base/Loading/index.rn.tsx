import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import { Animated, Easing } from 'react-native';
import classNames from 'classnames';
import type { ILoadingProps } from './type';
import { loadingImgBase64 } from './img';

const Loading: React.FC<ILoadingProps> = ({ className, style = {}, size = '24' }) => {
  // 1. 初始化 动画帧
  const numAni = useRef(new Animated.Value(0)).current;

  // 2. 定义转义
  const spin = numAni.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // 3. 初始化动画
  useEffect(() => {
    // 配置循环，然后执行 start 执行动画
    Animated.loop(
      // 配置过度动画
      Animated.timing(numAni, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.linear,
      }),
    ).start();
  });

  const rootClass = classNames(
    'flex flex-col items-center justify-center box-border',
    {
      'w-24 h-24': size === '24',
    },
    className,
  );

  return (
    <Animated.View
      // @ts-ignore
      className={rootClass}
      style={{
        // @ts-ignore
        ...style,
        transform: [{ rotate: spin }],
      }}
    >
      <Image className="w-full h-full" src={loadingImgBase64} mode="scaleToFill" />
    </Animated.View>
  );
};

export default React.memo(Loading);
