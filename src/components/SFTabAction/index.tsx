import React, { useEffect, useMemo, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import { hoverOpacity } from '@/style/tools';

interface ITabActionItem {}

interface ISFTabAction extends IGlobalComponent {
  tabs: string[];
  active: number;
  onChange: (index: number) => void;
}

const SFTabAction: React.FC<ISFTabAction> = ({ tabs, className, style, active, onChange }) => {
  const rootClass = classNames('w-359 h-56 relative', className);
  const renderLeftActiveBg = () => {
    return (
      <View className="w-359 h-56 relative">
        <View className="absolute w-179 h-16 rounded-8 bg-white top-0 left-0 z-1" />
        <View className="absolute w-359 h-48 bg-white top-8 left-0 z-1" />
        <View className="absolute bg-F3F5F7 w-194 h-16 rounded-8 right-0 top-2 z-0" />
        <View className="absolute bg-F3F5F7 w-179 h-46 right-0 top-8 rounded-bl-4 z-2" />
      </View>
    );
  };

  const renderRightActiveBg = () => {
    return (
      <View className="w-359 h-56 relative">
        <View className="absolute bg-F3F5F7 w-194 h-16 rounded-8 left-0 top-2 z-0" />
        <View className="absolute bg-F3F5F7 w-179 h-46 left-0 top-8 rounded-br-4 z-2" />
        <View className="absolute w-179 h-16 rounded-8 bg-white top-0 right-0 z-1" />
        <View className="absolute w-359 h-48 bg-white top-8 right-0 z-1" />
      </View>
    );
  };

  const onActionClick = (index: number) => {
    onChange(index);
  };

  return (
    <View className={rootClass} style={style}>
      {active === 0 ? renderLeftActiveBg() : renderRightActiveBg()}
      <View className="w-359 h-56 absolute top-0 left-0 flex flex-row justify-around items-center z-3">
        <View
          className="w-179 h-56 flex justify-center items-center"
          {...hoverOpacity}
          onClick={() => onActionClick(0)}
        >
          <Text
            className={
              active === 0 ? 'text-16 text-2C2A2D font-semibold' : 'text-14 text-6A6A6A font-medium'
            }
          >
            {tabs[0]}
          </Text>
        </View>
        <View
          className="w-179 h-56 flex justify-center items-center"
          {...hoverOpacity}
          onClick={() => onActionClick(1)}
        >
          <Text
            className={
              active === 1 ? 'text-16 text-2C2A2D font-semibold' : 'text-14 text-6A6A6A font-medium'
            }
          >
            {tabs[1]}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default React.memo(SFTabAction);
