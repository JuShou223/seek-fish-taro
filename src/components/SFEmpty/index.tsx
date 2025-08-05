/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/components/SFEmpty/index.tsx
 * @Description:
 */
import React from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import SvgImage from '@/components/base/SvgImage';

interface IEmptyProps extends IGlobalComponent {
  image?: any;
  text?: string;
  imageClass?: string;
  imageSizeClassName?: string;
  textClass?: string;
  top?: number;
}

const SFEmpty: React.FC<IEmptyProps> = ({
  image = 'svg_sale_empty',
  text = '数据空空如也~',
  className,
  style = {},
  imageSizeClassName = 'w-71 h-71',
  imageClassName,
  textClassName,
  top = 200,
}) => {
  const containerClass = classNames(
    'flex flex-col justify-center items-center w-full box-border',
    className,
  );

  const imageClass = classNames(imageSizeClassName, imageClassName);
  const textClass = classNames(
    textClassName ? textClassName : 'font-medium text-20 mt-20 text-black',
  );

  return (
    <View className={containerClass} style={{ ...(style as any), paddingTop: top }}>
      <SvgImage name={image} className={imageClass} />
      <Text className={textClass}>{text}</Text>
    </View>
  );
};

export default SFEmpty;
