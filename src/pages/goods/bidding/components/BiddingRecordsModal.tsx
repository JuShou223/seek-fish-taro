import React from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

interface BiddingRecord {
  id: number;
  createdTime: string;
  nickname: string;
  avatarUrl: string;
  biddingPrice: number;
}

interface BiddingRecordsModalProps {
  isOpen: boolean;
  records: BiddingRecord[];
  loading: boolean;
  modalMaxHeight: number | string;
  modalHeaderHeight: number | string;
  onClose: () => void;
}

const BiddingRecordsModal: React.FC<BiddingRecordsModalProps> = ({
  isOpen,
  records,
  loading,
  modalMaxHeight,
  modalHeaderHeight,
  onClose,
}) => {
  if (!isOpen) return null;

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

  const getNumber = (value: number | string) =>
    typeof value === 'number' ? value : parseFloat(value as string) || 0;

  const modalScrollViewHeight = getNumber(modalMaxHeight) - getNumber(modalHeaderHeight);

  return (
    <View className="absolute bottom-0 inset-0 z-50 w-full h-full flex items-end justify-center bg-black-50">
      <View
        style={{ height: modalMaxHeight }}
        className="absolute bottom-0 bg-white rounded-t-16 w-full flex flex-col"
      >
        {/* 弹窗头部 */}
        <View
          style={{ height: modalHeaderHeight }}
          className="flex flex-row justify-between items-center px-16 border-b-1px border-gray-200"
        >
          <Text className="text-18 font-medium text-black">竞拍记录</Text>
          <View className="w-24 h-24 flex items-center justify-center" onClick={onClose}>
            <SvgImage name="svg_close" className="w-16 h-16" />
          </View>
        </View>

        {/* 竞拍记录列表 */}
        <ScrollView style={{ height: modalScrollViewHeight }} scrollY>
          <View className="px-16 py-16">
            {records.length > 0 ? (
              records.map(bid => (
                <View key={bid.id} className="flex flex-row items-center py-12">
                  <Image
                    className="w-48 h-48 rounded-full mr-12"
                    src={bid.avatarUrl}
                    mode="aspectFill"
                  />
                  <View className="flex-1">
                    <Text className="text-16 font-medium text-black mb-4">{bid.nickname}</Text>
                    <Text className="text-12 text-gray-500">{formatDateTime(bid.createdTime)}</Text>
                  </View>
                  <Text className="text-18 font-medium text-1E40AF">
                    {formatPrice(bid.biddingPrice)}
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-gray-500 text-center mt-16">暂无竞拍记录</Text>
            )}

            {loading && <Text className="text-gray-400 text-center mt-8">加载中...</Text>}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default BiddingRecordsModal;
