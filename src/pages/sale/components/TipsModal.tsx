/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/sale/components/TipsModal.tsx
 * @Description:
 */
import { View, Text } from '@tarojs/components';
import React from 'react';
import Modal from '../../../components/base/Modal';

const TipsModal: React.FC<{ show: boolean; onConfirm: any }> = ({ show = false, onConfirm }) => {
  return (
    <Modal title="可选商品说明" isOpened={show} onConfirm={onConfirm} confirmText="关闭" hideCancel>
      <View className="box-border w-full px-12 h-180">
        <View className="flex flex-row w-full">
          <Text className="font-semibold text-2C2A2D text-14">自有商品 </Text>
          <Text className="text-14 text-6A6A6A">只能选择未发布到物鱼店铺的自有商品</Text>
        </View>
        <View className="flex flex-row w-full mt-24">
          <Text className="font-semibold text-2C2A2D text-14">受托商品 </Text>
          <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
            可将他人寄售，还未发布到物鱼店铺且待销售库存＞0的商品发布到物鱼店铺
          </Text>
        </View>
      </View>
    </Modal>
  );
};

export default React.memo(TipsModal);
