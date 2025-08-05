/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/list/components/TipsModal.tsx
 * @Description:
 */
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text } from '@tarojs/components';
import React from 'react';

const TipsModal: React.FC<{ content: string; show: boolean; onCancel: any }> = ({
  content,
  show = false,
  onCancel,
}) => {
  return (
    <FloatLayout isOpened={show} onClose={onCancel} showCloseIcon>
      <View className="box-border w-full rounded-t-8">
        <View className="flex flex-row items-center justify-center bg-white h-54">
          <Text className="font-semibold text-18 text-2C2A2D">名词解释</Text>
        </View>
        <View className="box-border w-full p-12 h-450">
          <Text className="w-full">
            <Text className="font-semibold text-2C2A2D text-14">受托结算：</Text>
            <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
              寄售商品售出后，通过物鱼创建受托结算订单支付给物鱼基地和寄售方。
            </Text>
          </Text>
          <View className="w-full mt-32">
            <Text className="w-full">
              <Text className="font-semibold text-2C2A2D text-14">创建方式：</Text>
              <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                物鱼店铺售出的寄售商品，售卖订单结算完成时，系统自动创建未结算的订单。非物鱼店铺售出时，需手动创建。
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(TipsModal);
