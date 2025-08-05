import { IGlobalComponent } from '@/types/global';
import { View, Text, Image } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import React from 'react';
import { InfoData } from '../type';

interface IProps extends IGlobalComponent {
  infoData: InfoData;
  cardClass: string;
}

const SendInfoCard: React.FC<IProps> = ({ infoData, cardClass }) => {
  const jumpToWuyuPage = () => {
    const image = 'https://static.wuyushepin.com/static/img/0926-C9jYwj.jpg';
    navigateTo({
      url: '/pages/home/introduce/index?url=' + encodeURIComponent(image) + '&backType=white',
    });
  };

  return (
    <View className={cardClass} onClick={jumpToWuyuPage}>
      <View className="flex flex-row items-center">
        <SvgImage name="svg_WUYU_service" className="w-15 h-17 ml-2" />
        <Text className="text-14 font-medium ml-7 text-2C2A2D" style="flex: 1">
          物鱼基地服务
        </Text>
        <SvgImage name="svg_goods_list_right_16" className="w-16 h-16" />
      </View>
    </View>
  );
};

export default React.memo(SendInfoCard);
