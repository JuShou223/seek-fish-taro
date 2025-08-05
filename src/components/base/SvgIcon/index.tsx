import React from 'react';
import { View, Image, ITouchEvent } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import { showHoverOpacity } from '@/style/tools';
import SvgImage from '@/components/base/SvgImage';

interface ISvgIconProps extends IGlobalComponent {
  iconClass?: string;
  icon: any;
  onClick?: (event: ITouchEvent) => void;
}

const SvgIcon: React.FC<ISvgIconProps> = ({ className, iconClass, style, icon, onClick }) => {
  const rootClass = classNames(className, iconClass);
  return (
    <View className={rootClass} style={style} onClick={onClick} {...showHoverOpacity(!!onClick)}>
      <SvgImage name={icon} className={iconClass} />
    </View>
  );
};

export default React.memo(SvgIcon);
