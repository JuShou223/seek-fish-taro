import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import classNames from 'classnames';

import type { ILoadingProps } from './type';
import { loadingImgBase64 } from './img';
import './loading.scss';

const Loading: React.FC<ILoadingProps> = ({ className, style, size = '24' }) => {
  const rootClass = classNames(
    'flex flex-col items-center justify-center box-border',
    {
      'w-24 h-24': size === '24',
    },
    className,
  );

  return (
    <View style={style} className={rootClass}>
      <Image className="w-full h-full sf-body--loading" src={loadingImgBase64} mode="scaleToFill" />
    </View>
  );
};

export default React.memo(Loading);
