import { IGlobalComponent } from '@/types/global';
import { View, Text } from '@tarojs/components';
import React from 'react';
import SFTextarea from '@/components/SFTextarea';
import SFUploader from '@/components/SFUploader';
import { navigateTo } from '@/utils/router';
import { InfoData } from '../type';

interface IProps extends IGlobalComponent {
  infoData: InfoData;
  cardClass: string;
}

const GoodsMainInfoCard: React.FC<IProps> = ({ infoData, cardClass }) => {
  const toRuleHelp = () => {
    navigateTo({
      url: '/pages/workspace/library/ruleHelp/index',
    });
  };

  return (
    <View className={cardClass}>
      <View className="pb-10" onClick={toRuleHelp}>
        <Text className="text-007AFF text-12">了解物鱼商品寄售规则</Text>
      </View>
      <Text className="text-16 font-medium">商品标题</Text>
      <SFTextarea
        textClassName="h-58 w-full text-14 text-2C2A2D font-medium"
        className="box-border w-full h-64 px-6 py-3 mt-8 bg-F3F5F7 rounded-4"
        value={infoData.goodsName}
        disabled
      />
      <Text className="text-14 font-medium mt-20">商品图片</Text>
      <SFUploader type="special" className="mt-11" initialFileList={infoData.spuImages} disabled />
    </View>
  );
};

export default React.memo(GoodsMainInfoCard);
