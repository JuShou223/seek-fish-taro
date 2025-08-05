import { IGlobalComponent } from '@/types/global';
import { View, Text, Image } from '@tarojs/components';
import SFKeyValue from '@/components/SFKeyValue';
import SvgImage from '@/components/base/SvgImage';
import React from 'react';
import { InfoData } from '../type';

interface IProps extends IGlobalComponent {
  infoData: InfoData;
  cardClass: string;
}

const GoodsDetailInfoCard: React.FC<IProps> = ({ infoData, cardClass }) => {
  const Items = () => {
    return infoData.goodsDetails.map((item, index) => {
      const { type, value } = item;
      if (type === 1) {
        return (
          <Text className="text-6A6A6A text-14 font-normal" key={index}>
            {value}
          </Text>
        );
      } else {
        return <Image src={value} className="bg-FFFFFF w-full" mode="widthFix" key={index} />;
      }
    });
  };
  return (
    <View className={cardClass}>
      <View className="flex flex-row items-center">
        <SvgImage name="svg_goods_detail" className="w-16 h-16 mx-2 my-2" />
        <Text className="text-16 font-medium ml-7 text-2C2A2D">商品细节</Text>
      </View>
      <View className="mt-15 rounded-2 bg-F3F5F7 px-9 py-12">{Items()}</View>
    </View>
  );
};

export default React.memo(GoodsDetailInfoCard);
