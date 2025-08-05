import React, { useEffect, useRef } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import { CommonEvent } from '@tarojs/components/types/common';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import SvgImage from '@/components/base/SvgImage';

interface ICheckIcon extends IGlobalComponent {
  selected: boolean;
  disabled?: boolean;
}

const CheckIcon: React.FC<ICheckIcon> = ({ selected, disabled }) => {
  if (disabled) {
    return <View className="w-16 h-16 rounded-full border border-solid border-D7D7D7 bg-D7D7D7" />;
  }

  return selected ? (
    <SvgImage name="svg_selected-round" className="w-16 h-16" />
  ) : (
    <View className="w-16 h-16 rounded-full border border-solid border-D7D7D7" />
  );
};

export default React.memo(CheckIcon);
