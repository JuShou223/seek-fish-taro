import React from 'react';
import { View, Text } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

interface BiddingInfoProps {
  goodsName: string;
  viewCount: number;
  currentPrice: number;
  startPrice: number;
  skuCode: string;
  startTime: string;
  endTime: string;
  biddingCount: number;
}

const BiddingInfo: React.FC<BiddingInfoProps> = ({
  goodsName,
  viewCount,
  currentPrice,
  startPrice,
  skuCode,
  startTime,
  endTime,
  biddingCount,
}) => {
  const formatPrice = (price: number) =>
    typeof price === 'number' ? `¥${price.toFixed(2)}` : '--';

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(
      2,
      '0',
    )}`;
  };

  return (
    <View className="p-16">
      {/* 标题与浏览量 */}
      <View className="flex flex-row justify-between items-center mb-16">
        <Text style={{ width: '80%' }} className="text-20 font-medium text-black grow-1 pr-16">
          {goodsName}
        </Text>
        <View className="flex flex-row items-center">
          <SvgImage name="svg_eye" className="w-16 h-16 mr-8" />
          <Text className="text-14 text-gray-500">{viewCount?.toLocaleString() ?? 0}</Text>
        </View>
      </View>

      {/* 价格信息 */}
      <View className="bg-1E40AF0D rounded-12 p-16 mb-16">
        <View className="flex flex-row justify-between mb-8">
          <Text className="text-14 text-4B5563">当前价</Text>
          <Text className="text-20 font-medium text-1E40AF">{formatPrice(currentPrice)}</Text>
        </View>
        <View className="flex flex-row justify-between">
          <Text className="text-14 text-4B5563">起拍价</Text>
          <Text className="text-14 text-111827">{formatPrice(startPrice)}</Text>
        </View>
      </View>

      {/* 详细信息 */}
      <View className="mb-24">
        <View className="flex flex-row justify-between mb-8">
          <Text className="text-14 text-4B5563">唯一码</Text>
          <Text className="text-14 text-111827">{skuCode}</Text>
        </View>
        <View className="flex flex-row justify-between mb-8">
          <Text className="text-14 text-4B5563">开拍时间</Text>
          <Text className="text-14 text-111827">{formatDateTime(startTime)}</Text>
        </View>
        <View className="flex flex-row justify-between mb-8">
          <Text className="text-14 text-4B5563">结束时间</Text>
          <Text className="text-14 text-111827">{formatDateTime(endTime)}</Text>
        </View>
        <View className="flex flex-row justify-between">
          <Text className="text-14 text-4B5563">竞拍次数</Text>
          <Text className="text-14 text-111827">{biddingCount ?? 0}</Text>
        </View>
      </View>
    </View>
  );
};

export default BiddingInfo;
