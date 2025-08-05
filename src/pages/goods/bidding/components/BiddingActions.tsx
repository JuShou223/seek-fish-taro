import React from 'react';
import { View, Text } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

interface BiddingActionsProps {
  height: number | string;
  actionText: string;
  onContactService: () => void;
  onAction: () => void;
}

const BiddingActions: React.FC<BiddingActionsProps> = ({
  height,
  actionText,
  onContactService,
  onAction,
}) => {
  return (
    <View
      style={{ height }}
      className="box-border absolute bottom-0 left-0 right-0 bg-white w-full px-16 flex flex-row justify-between items-center border-t-1px border-gray-200 z-50"
    >
      <View className="grow-1 mr-12">
        <View
          className="bg-transparent border border-solid border-1E40AF rounded-4 px-40 py-12 flex flex-row items-center justify-center"
          onClick={onContactService}
        >
          <SvgImage name="svg_goods_customer" color="#1E40AF" className="mr-8 w-14 h-14" />
          <Text className="text-1E40AF text-14 font-medium">联系客服</Text>
        </View>
      </View>
      <View className="grow-1">
        <View
          className={`rounded-4 px-48 py-12 flex items-center justify-center ${
            actionText === '已结束' ? 'bg-gray-400' : 'bg-1E40AF'
          }`}
          onClick={onAction}
        >
          <Text className="text-white text-14 font-medium">{actionText}</Text>
        </View>
      </View>
    </View>
  );
};

export default BiddingActions;
