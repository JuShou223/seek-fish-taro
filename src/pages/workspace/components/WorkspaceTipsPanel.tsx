import FloatLayout from '@/components/base/FloatLayout';
import { Text, View } from '@tarojs/components';
import React from 'react';

interface IProps {
  isOpened: boolean;
  onClose: () => void;
}

const WorkspaceTipsPanel: React.FC<IProps> = ({ isOpened, onClose }) => {
  return (
    <FloatLayout isOpened={isOpened} onClose={onClose} showCloseIcon>
      <View className="mt-44 w-full flex flex-col p-12 box-border">
        <View className="text-18 text-black font-medium">商品库名词解释</View>
        <Text className="mt-12 text-12 text-6A6A6A" space="ensp">
          <Text className="text-2C2A2D font-semibold">自有商品</Text>
          {'   '}商家自主销售的商品{'\n\n'}
          <Text className="text-2C2A2D font-semibold">寄售商品</Text>
          {'   '}
          商家不自主销售，将商品委托物鱼基地或物鱼严选商家代为销售。寄售商品需提前发货到对方指定的收货地址。当商品售出后，由受托方在物鱼平台进行寄售结算并打款给寄售方
          {'\n\n'}
          <Text className="text-2C2A2D font-semibold">寄售方、管理方和受托方：</Text>
          {'   '}
          寄售关系中，委托寄售的一方称为寄售方，管理寄售实物商品的为管理方，承接最终销售的一方称为受托方。受托方可根据销售情况进行变更
          {'\n\n'}
          <Text className="text-2C2A2D font-semibold">寄售价</Text>
          {'   '}
          提交寄售申请时，寄售方填写的供货价
          {'\n\n'}
          <Text className="text-2C2A2D font-semibold">寄售结算价</Text>
          {'   '}
          商品售出并结算时，由受托方或管理方填写的价格。寄售结算时，商品的寄售价需要调整，寄售方可主动联系最新的受托方或管理方进行变更。寄售结算支付产生的交易手续费将由寄售方承担，并在打款时自动扣除
        </Text>
      </View>
    </FloatLayout>
  );
};

export default React.memo(WorkspaceTipsPanel);
