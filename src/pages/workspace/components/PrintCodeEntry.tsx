/*
 * @Author: bruce
 * @Date: 2025-01-16 17:00:30
 * @FilePath: /seek-fish-taro/src/pages/workspace/components/PrintCodeEntry.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import { Text, View } from '@tarojs/components';
import React from 'react';

interface IProps {}

const PrintCodeEntry: React.FC<IProps> = () => {
  const viewPage = () => {
    navigateTo({ url: '/pages/workspace/library/print/index' });
  };

  return (
    <View className="box-border flex flex-row justify-between items-center w-full pr-12 pl-17 h-40">
      <View className="flex flex-row items-center">
        <SvgImage name="svg_print_icon" className="w-19 h-19" />
        <Text className="ml-8 text-1D2129 text-14">快速打印寄售码</Text>
      </View>
      <View
        className="flex flex-row items-center justify-center border border-solid w-60 rounded-4 border-F8BF82"
        onClick={viewPage}
      >
        <Text className="font-medium text-F8BF82 text-12">进入打印</Text>
      </View>
    </View>
  );
};

export default React.memo(PrintCodeEntry);
