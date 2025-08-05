import React from 'react';
import { View, Text } from '@tarojs/components';

interface BiddingDescriptionProps {
  description: string;
}

const BiddingDescription: React.FC<BiddingDescriptionProps> = ({ description }) => {
  if (!description) return null;

  return (
    <View className="mb-24">
      <Text className="text-16 font-medium text-black">拍品描述</Text>
      <View className="rounded-8 mt-8">
        <Text className="text-14 text-4B5563 leading-20">{description}</Text>
      </View>
    </View>
  );
};

export default BiddingDescription;
