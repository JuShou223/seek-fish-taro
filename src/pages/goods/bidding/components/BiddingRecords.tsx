import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

interface BiddingRecord {
  id: number;
  createdTime: string;
  nickname: string;
  avatarUrl: string;
  biddingPrice: number;
}

interface BiddingRecordsProps {
  records: BiddingRecord[];
  onShowMore: () => void;
}

const BiddingRecords: React.FC<BiddingRecordsProps> = ({ records, onShowMore }) => {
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
    <View className="mb-24">
      <Text className="text-16 font-medium text-black">竞拍记录</Text>
      <View className="bg-gray-50 rounded-12 p-16 mt-16">
        {records?.length > 0 ? (
          records.map(log => (
            <View key={log.id} className="flex flex-row justify-between items-center mb-20">
              <View className="flex flex-row items-center grow-1">
                <Image
                  className="w-32 h-32 rounded-full mr-12"
                  src={log.avatarUrl}
                  mode="aspectFill"
                />
                <View className="flex flex-col">
                  <Text className="text-14 font-medium text-black">{log.nickname}</Text>
                  <Text className="text-12 text-gray-500">{formatDateTime(log.createdTime)}</Text>
                </View>
              </View>
              <Text className="text-14 font-medium text-1E40AF">
                {formatPrice(log.biddingPrice)}
              </Text>
            </View>
          ))
        ) : (
          <Text className="text-14 text-gray-500">暂无竞拍记录</Text>
        )}
        <View
          onClick={onShowMore}
          className="text-1E40AF flex flex-row justify-center items-center border-t-1px border-solid border-gray-200 py-9"
        >
          <Text className="text-1E40AF">查看更多记录</Text>
          <SvgImage name="svg_right-arrow" color="#1E40AF" className="w-7 h-11 ml-2" />
        </View>
      </View>
    </View>
  );
};

export default BiddingRecords;
