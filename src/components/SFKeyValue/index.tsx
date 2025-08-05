import React, { useEffect, useRef, useState } from 'react';
import { View, Textarea, Text, Button, Image, ITouchEvent } from '@tarojs/components';
import classNames from 'classnames';
import { hoverOpacity, showHoverOpacity } from '@/style/tools';

import type { IGlobalComponent } from '@/types/global';
import Divider from '@/components/base/Divider';
import SvgImage from '@/components/base/SvgImage';
import SvgIcon from '@/components/base/SvgIcon';

interface ISFKeyValue extends IGlobalComponent {
  showMore?: boolean; // 显示右侧箭头
  title?: string;
  subTitle?: string;
  required?: boolean;
  placeholder?: string;
  onClick?: () => void;
  onTipsIconClick?: () => void;
  value?: string;
  divider?: boolean;
  titleWidth?: '78' | 'none';
  size?: 'normal' | 'large';
  titleStyle?: React.CSSProperties;
  bottomContent?: any; // 下方的Dom内容
}

const SFKeyValue: React.FC<ISFKeyValue> = ({
  showMore = true,
  title,
  subTitle,
  required,
  divider = true,
  onTipsIconClick,
  placeholder = '请选择',
  size = 'large',
  value,
  onClick,
  className,
  style,
  titleStyle = {},
  children,
  bottomContent,
}) => {
  const rootClass = classNames(
    'flex flex-col box-border',
    {
      'min-h-48': size === 'large',
      'min-h-32': size === 'normal',
    },
    className,
  );
  const _onTipsIconClick = (e: ITouchEvent) => {
    e?.stopPropagation?.();
    if (onTipsIconClick) {
      onTipsIconClick();
    }
  };

  return (
    <View className={rootClass} style={style} {...showHoverOpacity(!!onClick)} onClick={onClick}>
      <View
        className={classNames('flex flex-row justify-between min-h-48 bg-white box-border', {
          'min-h-48': size === 'large',
          'min-h-32': size === 'normal',
        })}
      >
        <View
          className={classNames('flex flex-row items-center shrink-0 min-w-78', {
            'h-48': size === 'large',
            'h-32': size === 'normal',
          })}
        >
          <View className="flex flex-col">
            <View className="flex flex-row justify-start items-center">
              <Text className={classNames('text-14 text-2C2A2D font-medium')} style={titleStyle}>
                {title}
                {required && <Text className="text-FF4848">*</Text>}
              </Text>
              {onTipsIconClick && (
                <SvgIcon
                  icon="svg_tips"
                  iconClass="w-16 h-16 "
                  className="ml-4"
                  onClick={_onTipsIconClick}
                />
              )}
            </View>
            {subTitle && <Text className="text-8 text-6A6A6A font-medium">{subTitle}</Text>}
          </View>
        </View>
        {children ? (
          children
        ) : (
          <View className="flex flex-row items-center box-border shrink py-14">
            <View className="flex flex-row justify-end items-center grow">
              {value && <Text className="text-14 text-black text-medium mr-5">{value}</Text>}
              {!value && placeholder && (
                <Text className="text-14 text-BDBDBD mr-5">{placeholder}</Text>
              )}
            </View>
            {showMore && <SvgImage name="svg_right-arrow" className="w-7 h-12" />}
          </View>
        )}
      </View>
      {bottomContent && bottomContent}
      {divider && <Divider />}
    </View>
  );
};

export default React.memo(SFKeyValue);
