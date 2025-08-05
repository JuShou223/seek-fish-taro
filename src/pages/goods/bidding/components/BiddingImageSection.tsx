/*
 * @Date: 2025-08-05 02:37:06
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-05 10:54:35
 * @Description:
 */
import React from 'react';
import { View, Image } from '@tarojs/components';

interface BiddingImageSectionProps {
  imageUrl: string;
  height: number | string;
}

const BiddingImageSection: React.FC<BiddingImageSectionProps> = ({ imageUrl, height }) => {
  return (
    <View style={{ height }} className="absolute top-0 w-full">
      <Image src={imageUrl} mode="aspectFill" className="absolute inset-0 w-full h-full" />
    </View>
  );
};

export default BiddingImageSection;
