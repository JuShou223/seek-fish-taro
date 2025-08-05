/*
 * @Date: 2025-07-24 09:04:48
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-07-31 21:06:58
 * @Description:
 */
import React, { useState } from 'react';
import { View } from '@tarojs/components';
import Home from '@/pages/purchase/components/Home';
import Identify from '@/pages/purchase/components/Identify';
import Maintain from '@/pages/purchase/components/Maintain';
import Bidding from '@/pages/purchase/components/Bidding';
import SFTabs from '@/components/SFTabs';

export default function TabChange() {
  const [index, setIndex] = useState(0);
  const [tabs] = useState(['全部', '竞拍', '鱼市码头', '鉴错赔付', '抛光养护']);

  return (
    <View className="w-full flex flex-col" style="flex: 1;overflow: hidden">
      <SFTabs
        fontSizeClass="text-16"
        activeColorClass="text-1E40AF"
        activeColorBgClass="bg-1E40AF"
        tabs={tabs}
        current={index}
        onCurrentChange={setIndex}
      />
      {index === 0 ? <Home /> : null}
      {index === 1 ? <Bidding /> : null}
      {index === 3 ? <Identify /> : null}
      {index === 4 ? <Maintain /> : null}
    </View>
  );
}
