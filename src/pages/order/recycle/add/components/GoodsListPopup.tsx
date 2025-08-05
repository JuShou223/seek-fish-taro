/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/add/components/GoodsListPopup.tsx
 * @Description: 寄售方弹窗
 */
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SvgImage from '@/components/base/SvgImage';
import SFSearch from '@/components/SFSearch';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import classNames from 'classnames';
import GoodsItem from '@/pages/order/entrusted/created/components/GoodsItem';
import { useGoodsPopup } from '../useGoodsPopup';

const GoodsListPopup: React.FC<{
  show: boolean;
  tips?: string;
  onCancel: any;
  onConfirm: any;
}> = ({ show = false, tips, onCancel, onConfirm }) => {
  const { containerHeight: scrollViewHeight } = useScrollViewHook({
    topHeight: 280,
  });
  const {
    list,
    disabled,
    onGetGoodsList,
    onSearch,
    onScrollToLower,
    handleConfirm,
    onChangeGoodsItem,
    onSkuItemChange,
    onSkuItemChangeCount,
  } = useGoodsPopup();

  useEffect(() => {
    if (show) {
      onGetGoodsList();
    }
  }, [show]);

  const floatLayoutHeight = useMemo(() => {
    const popupHeight = px2pix(44 + 84 + 104, 1) + scrollViewHeight;
    return popupHeight;
  }, []);

  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      showCloseIcon={false}
      height={floatLayoutHeight}
    >
      <View className="box-border w-full bg-white">
        <View className="relative flex flex-row items-center justify-center w-full bg-white h-44">
          <Text className="font-medium text-2C2A2D text-18">选择商品</Text>
          <View
            className="absolute flex flex-row items-center justify-end right-12 top-12 z-1"
            onClick={onCancel}
          >
            <SvgImage name="svg_close-small" className="w-14 h-14" />
          </View>
        </View>

        <View className="box-border flex flex-row items-center w-full px-12 mb-8">
          <View className="w-317">
            <SFSearch placeholder="商品标题/品牌" onSearch={onSearch} />
          </View>
          <View className="ml-4">
            <Text className="text-2C2A2D text-14">搜索</Text>
          </View>
        </View>

        {tips && (
          <View
            className="box-border flex flex-row items-center w-full px-12 h-26"
            style={{ backgroundColor: 'rgba(248, 191, 130, 0.30)' }}
          >
            <Text className="text-2C2A2D text-12">{tips}</Text>
          </View>
        )}

        <ScrollView
          className="w-full"
          scrollY
          enhanced
          showScrollbar={false}
          style={{ height: scrollViewHeight }}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
          onScrollToLower={onScrollToLower}
        >
          <View className="box-border w-full h-full p-12">
            {list.length > 0 &&
              list.map((item, index) => {
                return (
                  <GoodsItem
                    key={index}
                    goodsItem={item}
                    goodsIndex={index}
                    onChangeItem={onChangeGoodsItem}
                    onSkuChange={onSkuItemChange}
                    onSkuChangeCount={onSkuItemChangeCount}
                  />
                );
              })}
            {list.length === 0 && (
              <View
                className="flex flex-row items-center justify-center w-full h-full bg-white"
                style={{ height: scrollViewHeight }}
              >
                <View className="flex flex-col items-center justify-center">
                  <SvgImage name="svg_sale_empty" className="w-64 h-64" />
                  <View className="mt-19">
                    <Text className="font-medium text-black text-20">暂无商品</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        <View
          className="flex flex-row items-center justify-center h-84"
          onClick={() => {
            handleConfirm(onConfirm, onCancel);
          }}
        >
          <View
            className={classNames(
              'flex flex-row items-center justify-center w-343 h-38  rounded-4',
              disabled ? 'bg-BDBDBD' : 'bg-2C2A2D',
            )}
          >
            <Text className="text-white text-20">确定</Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(GoodsListPopup);
