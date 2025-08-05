/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/consign/list/components/TipsModal.tsx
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
          <Text className="text-14 text-6A6A6A">
            只支持查看已结算的商品。如需了解商品的最新售卖情况，请主动联系受托方或管理方。
          </Text>
          <View className="w-full mt-12">
            <Text className="w-full">
              <Text className="font-semibold text-2C2A2D text-14">寄售结算：</Text>
              <Text className="text-14 text-6A6A6A">寄售方查看已结算的受托订单。</Text>
            </Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(TipsModal);
