import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Text } from '@tarojs/components';
import { Animated } from 'react-native';
import classNames from 'classnames';
import type { BaseEventOrig, MovableViewProps, ITouchEvent } from '@tarojs/components';

import { Swipeable } from 'react-native-gesture-handler';

import envStore from '@/store/env';
import type { IGlobalComponent } from '@/types/global';
import { useMeasure } from '@/hooks/useMeasure';
import { uuid } from '@/utils';
import { emit, useEventBus } from '@/libs/eventBus';

export interface ISwipeActionOption {
  id?: string; // 选项唯一标识
  text: string; // 选项名称
  style?: object | string; // 选项样式
  className?: string; // 选项样式类名
  textWidth?: number;
}

export interface ISwipeAction extends IGlobalComponent {
  isOpened?: boolean; // 是否开启 default: false
  disabled?: boolean; // 是否禁止滑动 default: false
  autoClose?: boolean; // 点击选项是否自动关闭
  options?: ISwipeActionOption[]; // 滑动选项
  onClick?: (item: ISwipeActionOption, index: number) => void;
  onClose?: () => void;
  onOpened?: () => void;
}

const SFSwipeAction: React.FC<ISwipeAction> = ({
  className,
  style,
  children,
  disabled = false,
  autoClose = true,
  options,
  onClick,
  onClose,
  onOpened,
  isOpened: initIsOpened = false,
  ...props
}) => {
  const componentId = useRef(uuid());
  const optionsLength = useMemo<number>(() => options?.length || 0, [options]);
  const [swipeableRow, setSwipeableRow] = useState<Swipeable | null>(null);

  useEventBus('swipeOpen', (payload: string) => {
    if (payload !== componentId.current) {
      close();
    }
  });

  const rootClass = classNames('bg-common w-full h-auto overflow-hidden relative', className);

  const close = () => {
    swipeableRow?.close();
  };

  const handleOptionClick = (item: ISwipeActionOption, index: number) => {
    onClick?.(item, index);
    if (autoClose) {
      close();
    }
  };

  const handleSwipeOpen = useCallback((direction: 'left' | 'right') => {
    // 打开了
    emit('swipeOpen', componentId.current);
  }, []);

  const renderRightAction = (item, index, progress) => {
    const idx = optionsLength - 1 - index;
    const trans = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [64 * (idx + 1), 0],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        key={`${item.text}-${index}`}
        style={{ flex: 1, transform: [{ translateX: trans }] }}
      >
        <View
          className={classNames('h-full w-64 flex items-center justify-center', item.className)}
          hoverStyle={{ opacity: 0.7 }}
          style={{ ...(item.style || {}), writingMode: 'vertical-lr' }}
          onClick={() => handleOptionClick(item, index)}
        >
          <Text className="text-white text-14 text-center" style={{ width: item.textWidth || 35 }}>
            {item.text}
          </Text>
        </View>
      </Animated.View>
    );
  };

  const renderRightActions = progress => {
    if (!options || options.length === 0) return null;
    return (
      <View className="flex flex-row items-center " style={{ width: 64 * (options?.length || 0) }}>
        {options.map((item, index) => renderRightAction(item, index, progress))}
      </View>
    );
  };

  return (
    <View className={rootClass}>
      <Swipeable
        ref={setSwipeableRow}
        friction={2}
        renderRightActions={renderRightActions}
        overshootRight={!disabled}
        onSwipeableOpen={handleSwipeOpen}
      >
        {children}
      </Swipeable>
    </View>
  );
};

export default SFSwipeAction;
