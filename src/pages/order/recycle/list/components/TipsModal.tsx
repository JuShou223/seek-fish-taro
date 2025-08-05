/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/list/components/TipsModal.tsx
 * @Description:
 */
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text } from '@tarojs/components';
import React from 'react';

const TipsModal: React.FC<{ show: boolean; onCancel: any }> = ({ show = false, onCancel }) => {
  return (
    <FloatLayout isOpened={show} onClose={onCancel} showCloseIcon>
      <View className="box-border w-full rounded-t-8">
        <View className="flex flex-row items-center justify-center bg-white h-54">
          <Text className="font-semibold text-18 text-2C2A2D">名词解释</Text>
        </View>
        <View className="box-border w-full p-12 h-450">
          <View className="w-full mt-12">
            <Text className="w-full">
              <Text className="font-semibold text-2C2A2D text-14">回收管理：</Text>
              <Text className="text-14 text-6A6A6A">管理回收商品的入库进展。</Text>
            </Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(TipsModal);
