/*
 * @Author: bruce
 * @Date: 2024-08-28 08:41:54
 * @FilePath: /seek-fish-taro/src/pages/user/components/CheckboxItem.tsx
 * @Description:
 */
import { View, Text, ScrollView, Image, Input } from '@tarojs/components';
import Checkbox from '@/components/base/Checkbox';
import React, { useState } from 'react';

interface ICheckboxItemProps {
  label: string;
  checkLabel: string;
  confirm: any;
}

const CheckboxItem: React.FC<ICheckboxItemProps> = ({ label, checkLabel, confirm }) => {
  const [checked, setChecked] = useState(false);

  const handleChange = (val: boolean) => {
    setChecked(val);
    confirm(val);
  };

  return (
    <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
      <View className="flex flex-row ">
        <Text className="font-medium text-2C2A2D text-14">{label}</Text>
      </View>
      <View className="flex flex-row items-center">
        <Checkbox
          className="mr-7"
          type="gray"
          initIsChecked={checked}
          checked={checked}
          onChange={val => handleChange(val)}
        ></Checkbox>
        <Text className="font-medium text-2C2A2D text-14">{checkLabel}</Text>
      </View>
    </View>
  );
};

export default React.memo(CheckboxItem);
