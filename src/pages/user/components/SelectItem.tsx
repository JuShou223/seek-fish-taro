/*
 * @Author: bruce
 * @Date: 2024-08-28 08:41:54
 * @FilePath: /seek-fish-taro/src/pages/user/components/SelectItem.tsx
 * @Description:
 */
import { View, Text, ScrollView, Image, Input, InputProps } from '@tarojs/components';
import React from 'react';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';

const SelectItem: React.FC<{
  label: string;
  value: string;
  select: any;
  isRequired?: boolean;
  disabled?: boolean;
  leftImage?: string;
}> = ({ label, value = '请选择', select, isRequired = false, disabled = false, leftImage }) => {
  const valueClassName = classNames(
    'mr-4  text-14',
    value !== '请选择' ? 'text-2C2A2D' : 'text-BDBDBD',
  );

  const handleSelect = () => {
    if (!disabled) {
      select();
    }
  };

  return (
    <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
      <View className="flex flex-row">
        <Text className="font-medium text-2C2A2D text-14">{label}</Text>
        {isRequired && <Text className="font-medium text-FF4848 text-16">*</Text>}
      </View>
      <View className="flex flex-row items-center justify-end" onClick={handleSelect}>
        {leftImage && (
          <View className="w-20 h-20 mr-8">
            <Image src={leftImage} className="w-full h-full" />
          </View>
        )}
        <Text className={valueClassName}>{value}</Text>
        {!disabled && <SvgImage name="svg_right-arrow" className="h-12 w-7" />}
      </View>
    </View>
  );
};

export default React.memo(SelectItem);
