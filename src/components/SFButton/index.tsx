import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import { debounce } from '@/utils/lodash';
import { isWeapp } from '@/utils/platform';

interface IButtonProps extends IGlobalComponent {
  plain?: boolean;
  size?: 'large' | 'normal' | 'small' | 'custom';
  type?: 'primary' | 'black' | 'gray';
  onClick?: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
  width?: 'full' | 'auto' | 'none';
  disabledClass?: string;
  useWxButton?: boolean;
}

const SFButton: React.FC<IButtonProps> = ({
  plain = false,
  disabled,
  size = 'normal',
  type = 'primary',
  children,
  onClick,
  className,
  disabledClass,
  width = 'full',
  style,
  useWxButton = false,
}) => {
  const rootClass = classNames(
    'rounded-4 flex flex-row items-center justify-center',
    { 'w-full': width === 'full', 'w-auto': width === 'auto' },
    'box-border',
    {
      'h-51 text-16 font-semibold': size === 'large',
      'h-38 text-16 font-medium': size === 'normal',
      'h-23 text-12 font-medium': size === 'small',
    },
    {
      tap: !disabled,
      // 'opacity-60': disabled,
      'border border-solid': plain,
    },
    type === 'primary' && {
      'bg-white text-F8BF82 border-F8BF82': plain && !disabled,
      'bg-white text-D8C9B9 border-D8C9B9': plain && disabled,
      'bg-1E40AF text-white': !plain && !disabled,
      'bg-1E40AF33 text-white': !plain && disabled,
    },
    type === 'black' && {
      'bg-white text-2C2A2D border-black': plain && !disabled,
      'bg-white text-BDBDBD border-BDBDBD': plain && disabled,
      'bg-2C2A2D text-white': !plain && !disabled,
      'bg-D7D7D7 text-white': !plain && disabled,
    },
    type === 'gray' && {
      'bg-white text-2C2A2D border-BDBDBD': plain && !disabled,
      'bg-white text-BDBDBD border-EFEFEF': plain && disabled,
      'bg-2C2A2D text-white': !plain && !disabled,
      'bg-F3F5F7 text-BDBDBD': !plain && disabled,
    },
    className,
  );

  if (useWxButton && isWeapp) {
    return (
      <Button
        className={rootClass}
        style={style}
        hoverStyle={disabled ? null : { opacity: 0.7 }}
        // onClick={debounce(onClick)}
        onTap={debounce(onClick)}
      >
        {children}
      </Button>
    );
  }

  return (
    <View
      className={rootClass}
      style={style}
      hoverStyle={disabled ? null : { opacity: 0.7 }}
      onClick={debounce(onClick)}
    >
      {children}
    </View>
  );
};

export default SFButton;
