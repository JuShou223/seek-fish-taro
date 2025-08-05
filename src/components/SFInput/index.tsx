import React, { useImperativeHandle, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button, Input, InputProps } from '@tarojs/components';
import classNames from 'classnames';
import { useCountdown } from 'usehooks-ts';
import type { IGlobalComponent } from '@/types/global';
import { showHoverOpacity } from '@/style/tools';
import { showSuccess } from '@/utils/toast';
import request from '@/utils/request';

export interface ICountdownRef {
  resetCountdownState: () => void;
}

interface IInputProps extends InputProps {
  leftType?: 'text';
  leftText?: string;
  rightType?: 'verifyCode' | 'text' | 'custom';
  rightChildren?: React.ReactNode;
  rightText?: string;
  rightDisabled?: boolean;
  onInput?: (e: any) => void;
  onRightClick?: (event?: any) => void;
  onRef?: React.Ref<ICountdownRef>;
}

const COUNT_DOWN_TIME = 60;

const SFInput: React.FC<IInputProps> = ({
  leftType,
  leftText,
  rightText,
  rightType,
  rightDisabled,
  onRightClick,
  value,
  className,
  style,
  rightChildren,
  onRef,
  onInput,
  ...props
}) => {
  // 显示倒计时
  const [showCountdown, setShowCountdown] = useState(false);
  const [count, { startCountdown, stopCountdown, resetCountdown }] = useCountdown({
    countStart: COUNT_DOWN_TIME,
  });

  const resetCountdownState = () => {
    setShowCountdown(false);
    resetCountdown();
  };

  useImperativeHandle(onRef, () => {
    return {
      resetCountdownState,
    };
  });

  const inputContainerClass = classNames(
    'h-50 bg-common border border-solid	border-E8E8E8',
    'rounded-6',
    'px-16',
    'flex flex-row items-center self-stretch',
    className,
  );

  const renderLeftText = () => {
    return <Text className="font-medium text-black text-16">{leftText}</Text>;
  };

  const renderRightText = () => {
    return (
      <View
        className={classNames('text-16 whitespace-nowrap', {
          'text-2C2A2D': !rightDisabled,
          'text-BDBDBD': rightDisabled,
        })}
        onClick={rightDisabled ? undefined : onRightClick}
        hoverStyle={!rightDisabled && { opacity: 0.7 }}
      >
        {rightText}
      </View>
    );
  };

  const handleVerifyCodeClick = () => {
    if (rightDisabled || showCountdown) {
      return;
    }
    setShowCountdown(true);
    startCountdown();
    const timer = setTimeout(() => {
      setShowCountdown(false);
      resetCountdown();
    }, COUNT_DOWN_TIME * 1000);

    onRightClick?.({ timer: timer, reset: resetCountdownState });
  };

  const renderVerifyCode = () => {
    return (
      <View
        className={classNames('text-16 font-medium shrink-0', {
          'text-BDBDBD': rightDisabled,
          'text-F8BF82': !rightDisabled && !showCountdown,
          'text-6A6A6A': !rightDisabled && showCountdown,
        })}
        onClick={handleVerifyCodeClick}
        {...showHoverOpacity(!rightDisabled && !showCountdown)}
      >
        {showCountdown ? `${count}秒后获取` : '获取验证码'}
      </View>
    );
  };

  return (
    <View className={inputContainerClass} style={style}>
      {leftType && (
        <View className="flex flex-row items-center w-66 shrink-0">
          {/* 左侧区域 */}
          {leftType === 'text' && renderLeftText()}
        </View>
      )}
      <Input
        value={value}
        placeholderClass="text-BDC5CD text-16"
        placeholderTextColor="#BDC5CD"
        onInput={e => {
          onInput?.(e);
          return e.detail.value;
        }}
        {...props}
        className="text-16 grow"
      />
      {/* 右侧区域 */}
      {rightType === 'verifyCode' && renderVerifyCode()}
      {rightType === 'text' && renderRightText()}
      {rightType === 'custom' && rightChildren}
    </View>
  );
};

export default React.memo(SFInput);
