/*
 * @Author: bruce
 * @Date: 2024-12-12 19:30:29
 * @FilePath: /seek-fish-taro/src/components/base/Checkbox/index.tsx
 * @Description:
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import { isWeapp } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';

interface ICheckbox extends IGlobalComponent {
  // initIsChecked?: boolean;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  type?: 'default' | 'gray' | 'round';
  width?: 'normal' | 'custom';
}

const Checkbox: React.FC<ICheckbox> = ({
  checked,
  onChange,
  disabled = false,
  type = 'default',
  width = 'normal',
  className,
  style,
}) => {
  const handleClick = (e: any) => {
    if (disabled) {
      return;
    }
    if (isWeapp) {
      e.stopPropagation();
    }
    onChange?.(!checked);
  };

  if (type === 'round') {
    if (checked) {
      return (
        <View className="w-16 h-16 mr-4 rounded-full" onClick={handleClick}>
          <SvgImage name="svg_selected-round" className="w-16 h-16" />
        </View>
      );
    }
    return (
      <View
        className="box-border w-16 h-16 mr-4 border border-solid rounded-full border-D7D7D7"
        onClick={handleClick}
      />
    );
  }

  const rootClass = classNames(
    'box-border flex justify-center items-center',
    'border-solid ',
    {
      'w-16 h-16': width === 'normal',
    },
    {
      'border-2 rounded-2': type === 'default',
      'border rounded-4': type === 'gray',
    },
    type === 'default' && {
      'bg-F6F6F6 border-E8E8E8': disabled,
      tap: !disabled,
      'bg-2C2A2D border-2C2A2D': !disabled && checked,
      'bg-FFFFFF border-BDBDBD': !disabled && !checked,
    },
    type === 'gray' && {
      // 'bg-F6F6F6 border-E8E8E8': disabled,
      tap: !disabled,
      'bg-F8BF82 border-B0783D': !disabled && checked,
      'bg-F6F6F6 border-E8E8E8': !disabled && !checked,
    },
    className,
  );

  return (
    <View
      className={rootClass}
      style={style}
      onClick={handleClick}
      hoverStyle={!disabled && { opacity: 0.7 }}
    >
      {checked && (
        <SvgImage
          name={type === 'gray' ? 'svg_base_checked-black' : 'svg_base_checked-yellow'}
          className="w-10 h-8"
          svg
        />
      )}
    </View>
  );
};

export default React.memo(Checkbox);
