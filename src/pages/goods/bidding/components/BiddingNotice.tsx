import React from 'react';
import { View, Text } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

interface BiddingNoticeProps {
  bottomHeight: string | number;
}

const BiddingNotice: React.FC<BiddingNoticeProps> = ({ bottomHeight }) => {
  return (
    <View>
      <Text className="text-16 font-medium text-black">竞拍须知</Text>

      <View style={{ marginBottom: bottomHeight }}>
        <View className="flex flex-row items-center mb-16 mt-16">
          <View className="w-34 h-34 overflow-hidden rounded-full flex items-center justify-center mr-12">
            <SvgImage name="svg_zpbz" className="w-34 h-34" />
          </View>
          <View className="flex flex-col grow-1">
            <Text className="text-14 font-medium text-black">正品保障</Text>
            <Text className="text-12 text-gray-500">专业鉴定团队，假一赔十</Text>
          </View>
        </View>

        <View className="flex flex-row items-center mb-16">
          <View className="w-34 h-34 overflow-hidden rounded-full flex items-center justify-center mr-12">
            <SvgImage name="svg_global" className="w-36 h-36" />
          </View>
          <View className="flex flex-col grow-1">
            <Text className="text-14 font-medium text-black">全球直邮</Text>
            <Text className="text-12 text-gray-500">支持海外直邮和保税仓发货</Text>
          </View>
        </View>

        <View className="flex flex-row items-center mb-16">
          <View className="w-34 h-34 rounded-full overflow-hidden flex items-center justify-center mr-12">
            <SvgImage name="svg_noreason" className="w-36 h-36" />
          </View>
          <View className="flex flex-col grow-1">
            <Text className="text-14 font-medium text-black">无理由退货</Text>
            <Text className="text-12 text-gray-500">收货后24小时内可申请退货</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default BiddingNotice;
