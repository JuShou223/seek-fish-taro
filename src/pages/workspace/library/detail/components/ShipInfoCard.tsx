import { IGlobalComponent } from '@/types/global';
import { View, Text, Image } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import React, { useState } from 'react';
import { ShipData } from '../type';

interface IProps extends IGlobalComponent {
  data: ShipData;
  orderId: number;
  index: number;
}

const ShipInfoCard: React.FC<IProps> = ({ data, orderId, index }) => {
  const toShipDetail = () => {
    navigateTo({
      url: `/pages/workspace/library/ship/index?orderId=${orderId}&index=${index}`,
    });
  };
  return (
    <View>
      <View className="flex">
        <Text className="text-16 font-medium text-2C2A2D">{data.packageTypeDesc}</Text>
      </View>
      <View
        className="mt-8 mb-12 bg-F3F5F7 h-32 flex flex-row items-center pl-8"
        onClick={toShipDetail}
      >
        <Text className="text-12 text-2C2A2D pr-22">{data.stateName}</Text>
        <Text
          numberOfLines={1}
          className="text-12 text-6A6A6A w-0 whitespace-nowrap overflow-hidden"
          style={{ flex: 1, textOverflow: 'ellipsis' }}
        >
          {data.nodeList[0].context}
        </Text>
        <SvgImage name="svg_goods_list_right_16" className="w-16 h-16 min-w-16 ml-4" />
      </View>
    </View>
  );
};

export default React.memo(ShipInfoCard);
