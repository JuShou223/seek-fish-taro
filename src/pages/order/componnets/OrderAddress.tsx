/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/OrderAddress.tsx
 * @Description: 订单地址
 */
import React, { useEffect, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

const OrderAddress: React.FC<any> = ({ detailInfo }) => {
  return (
    <View className="box-border w-full px-8 py-20 bg-white rounded-4">
      <View className="flex flex-row items-center font-medium text-2C2A2D text-14">
        <SvgImage name="svg_address" className="w-12 h-15" />
        <Text className="mx-4">{detailInfo.shippingName}</Text>
        <Text className="">{detailInfo.shippingPhone}</Text>
      </View>
      <View className="flex flex-row items-center w-full mt-8 font-medium text-2C2A2D text-12">
        {/* <Text className="mr-4">{detailInfo.shippingCountry}</Text> */}
        <Text className="mr-4">{detailInfo.shippingProvince}</Text>
        <Text className="mr-4">{detailInfo.shippingCity}</Text>
        <Text className="mr-4">{detailInfo.shippingDistrict}</Text>
        <Text className="mr-4">{detailInfo.shippingAddress?.trim()}</Text>
      </View>
    </View>
  );
};

export default React.memo(OrderAddress);
