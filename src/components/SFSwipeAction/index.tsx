import React, { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button, MovableArea, MovableView } from '@tarojs/components';
import classNames from 'classnames';
import type { BaseEventOrig, MovableViewProps, ITouchEvent } from '@tarojs/components';

import envStore from '@/store/env';
import type { IGlobalComponent } from '@/types/global';
import { useMeasure } from '@/hooks/useMeasure';
import { uuid, delayGetClientRect } from '@/utils';
import { emit, useEventBus } from '@/libs/eventBus';

export interface ISwipeActionOption {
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
  disabled,
  autoClose,
  options,
  onClick,
  onClose,
  onOpened,
  isOpened: initIsOpened = false,
  ...props
}) => {
  const moveX = useRef(0);
  const componentId = useRef(uuid());
  const containerId = useRef(uuid());
  const [offsetSize, setOffsetSize] = useState(0);
  const [eleWidth, setEleWidth] = useState(envStore.getState().windowWidth);
  const [isOpened, setIsOpened] = useState<boolean>(initIsOpened);
  const [maxOffsetSize, setMaxOffsetSize] = useState<number>(0);

  const rootClass = classNames('w-full h-auto overflow-hidden relative', className);

  useEventBus('swipeOpen', (payload: string) => {
    if (payload !== componentId.current) {
      resetPosition(false);
    }
  });

  const handleOptionClick = (item: ISwipeActionOption, index: number) => {
    onClick?.(item, index);
    resetPosition(false);
  };

  useEffect(() => {
    delayGetClientRect({
      selectorStr: '#swipeActionOptions-' + componentId.current,
    }).then(res => {
      if (res?.[0]?.width) {
        setMaxOffsetSize(res[0].width);
      }
    });
  });

  useEffect(() => {
    delayGetClientRect({
      selectorStr: '#moveableArea-' + containerId.current,
    }).then(res => {
      if (res?.[0]?.width) {
        setEleWidth(res[0].width);
      }
    });
  }, []);

  const resetPosition = (_isOpened: boolean) => {
    if (_isOpened) {
      setIsOpened(true);
      setOffsetSize(-maxOffsetSize);
      // });
    } else {
      // 关闭
      setOffsetSize(moveX.current);

      setTimeout(() => {
        setOffsetSize(0);
        setIsOpened(false);
      });
    }
  };

  const onChange = (e: any) => {
    let x = 0;
    // 小程序
    x = e.detail.x;
    moveX.current = x;
  };

  // 小程序 拖动结束
  const onTouchEnd = (e: ITouchEvent) => {
    if (Math.abs(moveX.current) < maxOffsetSize / 2) {
      // 关闭
      resetPosition(false);
      onClose?.();
    } else {
      // 打开
      resetPosition(true);
      onOpened?.();
      emit('swipeOpen', componentId.current);
    }
  };

  return (
    <View className={rootClass} style={style}>
      <MovableArea id={'moveableArea-' + containerId.current} className="relative w-full h-auto">
        <MovableView
          className="relative flex w-full h-auto"
          style={{ width: eleWidth + maxOffsetSize }}
          direction="horizontal"
          damping={50}
          animation
          x={offsetSize}
          disabled={disabled}
          onChange={onChange}
          onTouchEnd={onTouchEnd}
        >
          <View style={{ width: eleWidth + 1, zIndex: 1 }}>{children}</View>
          {Array.isArray(options) && options.length > 0 ? (
            <View
              id={'swipeActionOptions-' + componentId.current}
              className={classNames('absolute top-0 right-0 z-0 h-full flex flex-row')}
            >
              {options.map((item, index) => (
                <View
                  key={`${item.text}-${index}`}
                  className={classNames(
                    'h-full w-64 flex items-center justify-center',
                    item.className,
                  )}
                  style={item.style}
                  onClick={() => handleOptionClick(item, index)}
                >
                  <Text
                    className="text-white text-14 text-center"
                    style={{ width: item.textWidth || 35 }}
                  >
                    {item.text}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </MovableView>
      </MovableArea>
    </View>
  );
};

export default SFSwipeAction;
