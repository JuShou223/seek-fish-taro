/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/sale/components/SelectGoodsTypePopup.tsx
 * @Description: 选择商品弹窗
 */
import FloatLayout from '@/components/base/FloatLayout';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useEffect, useMemo, useState } from 'react';
import { navigateTo } from '@/utils/router';
import { useAccountStore } from '@/store/account';
import { isIOS, isRN } from '@/utils/platform';

const scrollViewHeight = 0;

const SelectGoodsTypePopup: React.FC<{
  show: boolean;
  onCancel: any;
  openGoods: any;
}> = ({ show = false, onCancel, openGoods }) => {
  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(278, 1) + scrollViewHeight + bottomHeight;
    return popupHeight;
  }, []);

  const handleSelect = (type: number) => {
    onCancel();
    if (type === 2) {
      setTimeout(
        () => {
          useAccountStore.getState().checkAccountAndDoAction(valid => {
            if (valid) {
              navigateTo({ url: '/pages/goods/create/index' });
            }
          });
        },
        isRN ? 150 : 0,
      );
    } else {
      if (isRN && isIOS()) {
        setTimeout(() => {
          openGoods();
        }, 700);
      } else {
        openGoods();
      }
    }
  };

  useEffect(() => {}, []);

  return (
    <FloatLayout isOpened={show} onClose={onCancel} height={floatLayoutHeight} showCloseIcon>
      <View className="box-border w-full px-16 py-16 bg-white rounded-t-8">
        <View className="w-full text-center">
          <Text className="font-medium text-black text-16">选择商品</Text>
        </View>
        <View className="w-full mt-24">
          <View
            className="box-border w-full px-16 pt-16 pb-20 rounded-4 bg-F3F5F7 h-80"
            onClick={() => {
              handleSelect(1);
            }}
          >
            <Text className="font-medium text-2C2A2D text-16">从商品库中选择（推荐）</Text>
            <View className="mt-8">
              <Text className="text-2C2A2D text-14">在商品库中创建并发布到多渠道，提升效率</Text>
            </View>
          </View>
          <View
            className="box-border w-full px-16 pt-16 pb-20 mt-16 rounded-4 bg-F3F5F7 h-80"
            onClick={() => {
              handleSelect(2);
            }}
          >
            <Text className="font-medium text-2C2A2D text-16">直接创建</Text>
            <View className="mt-8">
              <Text className="text-2C2A2D text-14">
                在物鱼店铺直接创建，创建成功自动新增到商品库
              </Text>
            </View>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SelectGoodsTypePopup);
