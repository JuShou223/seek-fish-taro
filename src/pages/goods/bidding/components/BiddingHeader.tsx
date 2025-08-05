import React from 'react';
import { View } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';

interface BiddingHeaderProps {
  statusBarHeight: number;
}

const BiddingHeader: React.FC<BiddingHeaderProps> = ({ statusBarHeight }) => {
  const TopMargin = 16; // 根据平台调整
  const onBack = () => {
    navigateBack();
  };
  return (
    <View
      style={{ paddingTop: statusBarHeight + TopMargin }}
      className="absolute top-0 left-0 right-0 flex flex-row justify-between items-center px-16 pb-16 z-10"
    >
      <View className="w-32 h-32 rounded-full flex items-center justify-center" onClick={onBack}>
        <SvgImage name="svg_back" className="w-32 h-32" />
      </View>
    </View>
  );
};

export default BiddingHeader;
