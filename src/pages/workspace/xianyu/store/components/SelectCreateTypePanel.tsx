import FloatLayout from '@/components/base/FloatLayout';
import SvgImage from '@/components/base/SvgImage';
import { hoverOpacity } from '@/style/tools';
import { isIOS, isRN } from '@/utils/platform';
import { navigateTo } from '@/utils/router';
import { type ITouchEvent, Text, View } from '@tarojs/components';
import React from 'react';

interface IProps {
  isOpened: boolean;
  onClose: () => void;
  openCheckGoods: () => void;
}

const SelectCreateTypePanel: React.FC<IProps> = ({ isOpened, onClose, openCheckGoods }) => {
  return (
    <FloatLayout
      isOpened={isOpened}
      onClose={onClose}
      showCloseIcon
      height={298}
      panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4 }}
    >
      <View className="box-border flex flex-col items-center w-full p-16">
        <View className="font-medium text-black text-16">请选择</View>
        <View
          className="box-border flex flex-col w-full p-16 mt-24 bg-F3F5F7 rounded-4"
          {...hoverOpacity}
          onClick={() => {
            onClose();
            setTimeout(
              () => {
                openCheckGoods();
              },
              isRN ? 500 : 0,
            );
          }}
        >
          <Text className="font-medium text-14 text-2C2A2D">商品库中选择</Text>
          <Text className="mt-8 text-14 text-2C2A2D">选择商品库已有商品发布到闲鱼</Text>
        </View>
        <View
          className="box-border flex flex-col w-full p-16 mt-16 bg-F3F5F7 rounded-4"
          {...hoverOpacity}
          onClick={() => {
            onClose();
            setTimeout(
              () => {
                navigateTo({ url: '/pages/workspace/library/create/index?goodsType=0' });
              },
              isRN ? 150 : 0,
            );
          }}
        >
          <View className="flex flex-row items-center">
            <Text className="font-medium text-14 text-2C2A2D">直接创建</Text>
          </View>
          <Text className="mt-8 text-14 text-2C2A2D">创建新的商品库商品并发布到闲鱼</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SelectCreateTypePanel);
