/*
 * @Author: bruce
 * @Date: 2024-10-17 10:02:58
 * @FilePath: /seek-fish-taro/src/components/SFPayPanel/payMethodRow.tsx
 * @Description:
 */
import CheckIcon from '@/components/base/CheckIcon';
import SvgImage from '@/components/base/SvgImage';
import { PayMethod, PayMethodMap } from '@/store/order';
import { isWeapp } from '@/utils/platform';
import { View, Text, Image } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

const PayMethodRow: React.FC<{
  type: PayMethod;
  selected: boolean;
  value?: number;
  disabled?: boolean;
  onChange: (type: PayMethod) => void;
}> = ({ type, selected, onChange, value, disabled = false }) => {
  console.log('🚀 ~ disabled:', disabled);
  const { title, icon } = PayMethodMap[type];
  const handleClick = () => {
    if (disabled) {
      return;
    }
    onChange(type);
  };

  return (
    <View
      onClick={handleClick}
      className={classNames('flex flex-col pt-12', { 'pb-12': value === undefined })}
    >
      <View className="flex flex-row items-center justify-between">
        <View className="flex flex-row items-center">
          <SvgImage name={icon} className="w-23 h-23" />
          <View className="ml-12 font-medium text-black text-14">{title}</View>
        </View>
        <CheckIcon selected={selected} disabled={disabled} />
      </View>
      {value !== undefined && (
        <View className="flex flex-row items-center mt-8 mb-4">
          <View className="mr-8 text-12 text-2C2A2D">当前余额</View>
          <Text className="font-semibold text-black text-14">¥ {value}</Text>
        </View>
      )}
    </View>
  );
};

export default React.memo(PayMethodRow);
