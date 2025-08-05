import FloatLayout from '@/components/base/FloatLayout';
import SvgImage from '@/components/base/SvgImage';
import { hoverOpacity } from '@/style/tools';
import { isIOS, isRN } from '@/utils/platform';
import { navigateTo } from '@/utils/router';
import { type ITouchEvent, Text, View } from '@tarojs/components';
import React from 'react';
import { SellerInfo } from '../type';

interface IProps {
  isOpened: boolean;
  sellerInfo: SellerInfo;
  onClose: () => void;
}

const MoreInfoPanel: React.FC<IProps> = ({ isOpened, onClose, sellerInfo }) => {
  return (
    <FloatLayout
      isOpened={isOpened}
      onClose={onClose}
      showCloseIcon
      height={200}
      panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4 }}
    >
      <View className="box-border flex flex-col items-center w-full p-16">
        <View className="font-medium text-black text-16">更多信息</View>
        {/*<View className="box-border w-full p-16 mt-16 rounded-4">*/}
        {/*  <Text>*/}
        {/*    <Text className="font-medium text-14 text-2C2A2D">卖家ID：</Text>*/}
        {/*    <Text className="mt-8 text-14 text-2C2A2D">{sellerInfo.id}</Text>*/}
        {/*  </Text>*/}
        {/*</View>*/}
        <View className="box-border w-full p-16 rounded-4">
          <Text>
            <Text className="font-medium text-14 text-2C2A2D">账号绑定：</Text>
            <Text className="mt-8 text-14 text-2C2A2D">{sellerInfo.xianYuExpireTime}到期</Text>
          </Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(MoreInfoPanel);
