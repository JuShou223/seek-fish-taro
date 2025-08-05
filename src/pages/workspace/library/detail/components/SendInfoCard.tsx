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

const SendInfoCard: React.FC<IProps> = ({ infoData, cardClass }) => {
  const Items = () => {
    const keyValues = [
      { name: '受托方', key: 'commissionStoreName' },
      { name: '管理方', key: 'wyBaseName' },
      { name: '业务人员', key: 'businessNo' },
    ];
    return keyValues.map(item => {
      const { name, key } = item;
      let content;
      if (key === 'businessNo') {
        content = `${infoData.businessNo}(${infoData.businessName})`;
      } else {
        content = infoData[key];
      }
      return (
        <SFKeyValue title={name} titleStyle={{ fontSize: 16 }} key={key}>
          <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
            <Text className="text-14 text-2C2A2D">{content}</Text>
          </View>
        </SFKeyValue>
      );
    });
  };
  return (
    <View className={cardClass}>
      <View className="flex flex-row items-center">
        <SvgImage name="svg_goods_info" className="w-20 h-20" />
        <Text className="text-16 font-medium ml-7 text-2C2A2D">寄售信息</Text>
      </View>
      {Items()}
    </View>
  );
};

export default React.memo(SendInfoCard);
