/*
 * @Author: bruce
 * @Date: 2024-08-06 14:55:13
 * @FilePath: /seek-fish-taro/src/components/base/FloatLayout/index.tsx
 * @Description:
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import { CommonEvent } from '@tarojs/components/types/common';
import classNames from 'classnames';

import { IFloatLayoutProps, IGradientConfig } from '@/components/base/FloatLayout/type';
import SvgImage from '@/components/base/SvgImage';

import './float-layout.scss';

const FloatLayout: React.FC<IFloatLayoutProps> = ({
  duration = 300,
  isOpened: _isOpened,
  showCloseIcon = true,
  onClose,
  className,
  height = 560,
  style,
  children,
  panelStyle = {},
  gradientConfig,
}) => {
  const rootClass = classNames(
    'at-float-layout',
    {
      'at-float-layout--active': _isOpened,
    },
    className,
  );

  const contentClass = classNames('at-float-layout__container layout');

  const handleTouchMove = (e: CommonEvent): void => {
    e.stopPropagation();
  };

  const close = () => {
    onClose?.();
  };

  /**
   * 生成小程序渐变背景样式
   * @param config 渐变配置
   * @returns 渐变样式对象
   */
  const generateGradientStyle = (config: IGradientConfig) => {
    const { direction = 'vertical', colors, locations } = config;

    if (!colors || colors.length < 2) {
      return {};
    }

    let gradientDirection;
    switch (direction) {
      case 'horizontal':
        gradientDirection = 'to right';
        break;
      case 'diagonal':
        gradientDirection = 'to bottom right';
        break;
      case 'vertical':
      default:
        gradientDirection = 'to bottom';
        break;
    }

    const colorStops = colors
      .map((color, index) => {
        const position = locations?.[index] ?? index / (colors.length - 1);
        return `${color} ${position * 100}%`;
      })
      .join(', ');

    return {
      background: `linear-gradient(${gradientDirection}, ${colorStops})`,
    };
  };

  return (
    <View className={rootClass} onTouchMove={handleTouchMove}>
      <View onClick={close} className="at-float-layout__overlay" />

      <View
        className={contentClass}
        style={{
          height,
          ...panelStyle,
          ...(gradientConfig?.enabled && gradientConfig.colors && gradientConfig.colors.length >= 2
            ? generateGradientStyle(gradientConfig)
            : {}),
        }}
      >
        {showCloseIcon && (
          <View
            className="absolute z-50 flex flex-row items-center justify-center w-24 h-24 top-7 right-10 tap"
            hoverStyle={{ opacity: 0.7 }}
            onClick={close}
          >
            <SvgImage name="svg_close-small" className="w-12 h-12" />
          </View>
        )}
        {children}
      </View>
    </View>
  );
};

export default React.memo(FloatLayout);
