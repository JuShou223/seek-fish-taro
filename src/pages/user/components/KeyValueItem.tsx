/*
 * @Author: bruce
 * @Date: 2024-08-28 08:41:54
 * @FilePath: /seek-fish-taro/src/pages/user/components/KeyValueItem.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import { View, Text, ScrollView, Image, Input } from '@tarojs/components';
import React, { useState } from 'react';

interface IKeyValueItemProps {
  label: string;
  handleAction: () => void;
}

const KeyValueItem: React.FC<IKeyValueItemProps> = ({ label, handleAction }) => {
  return (
    <View
      className="flex flex-row items-center justify-between w-full h-40 border-b-1px"
      onClick={() => handleAction()}
    >
      <View>
        <Text className="font-medium text-2C2A2D text-14">{label}</Text>
      </View>
      <View>
        <SvgImage name="svg_right-arrow" className="h-12 w-7" />
      </View>
    </View>
  );
};

export default React.memo(KeyValueItem);
