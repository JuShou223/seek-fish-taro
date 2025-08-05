import React, { CSSProperties, useEffect, useRef } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import { CommonEvent } from '@tarojs/components/types/common';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';

interface IDivider {
  height?: number; // 分割线高度 默认为设备上的1像素
  className?: string;
  style?: CSSProperties;
}

const Divider: React.FC<IDivider> = ({ height = 1, className, style = {} }) => {
  return (
    <View
      className={classNames('w-full bg-F6F6F6 h-1 shrink-0', className)}
      style={{ height, ...style }}
    ></View>
  );
};

export default React.memo(Divider);
