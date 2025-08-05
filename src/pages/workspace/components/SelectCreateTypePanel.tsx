import FloatLayout from '@/components/base/FloatLayout';
import SvgImage from '@/components/base/SvgImage';
import { useAccountStore } from '@/store/account';
import { hoverOpacity } from '@/style/tools';
import { isIOS, isRN } from '@/utils/platform';
import { navigateTo } from '@/utils/router';
import { type ITouchEvent, Text, View } from '@tarojs/components';
import React from 'react';

interface IProps {
  isOpened: boolean;
  onClose: () => void;
}

const SelectCreateTypePanel: React.FC<IProps> = ({ isOpened, onClose }) => {
  const _onConsignmentTipsClick = (e: ITouchEvent) => {
    e?.stopPropagation?.();
    onClose();
    setTimeout(
      () => {
        navigateTo({ url: '/pages/workspace/library/ruleHelp/index' });
      },
      isRN ? 150 : 0,
    );
  };

  return (
    <FloatLayout
      isOpened={isOpened}
      onClose={onClose}
      showCloseIcon
      height={298}
      panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4 }}
    >
      <View className="box-border flex flex-col items-center w-full p-16">
        <View className="font-medium text-black text-16">请选择创建商品类型</View>
        <View
          className="box-border flex flex-col w-full p-16 mt-24 bg-F3F5F7 rounded-4"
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
          <Text className="font-medium text-14 text-2C2A2D">自有商品</Text>
          <Text className="mt-8 text-14 text-2C2A2D">商家自主销售的商品</Text>
        </View>
        <View
          className="box-border flex flex-col w-full p-16 mt-16 bg-F3F5F7 rounded-4"
          {...hoverOpacity}
          onClick={() => {
            onClose();
            setTimeout(
              () => {
                navigateTo({ url: '/pages/workspace/library/create/index?goodsType=1' });
              },
              isRN ? 150 : 0,
            );
          }}
        >
          <View className="flex flex-row items-center">
            <Text className="font-medium text-14 text-2C2A2D">寄售商品</Text>
            <View className="ml-4" {...hoverOpacity} onClick={_onConsignmentTipsClick}>
              <SvgImage name="svg_tips" className="w-16 h-16" />
            </View>
          </View>
          <Text className="mt-8 text-14 text-2C2A2D">委托物鱼平台或其他物鱼严选商家销售的商品</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SelectCreateTypePanel);
