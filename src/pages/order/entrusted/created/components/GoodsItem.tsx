/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/created/components/GoodsItem.tsx
 * @Description: 受托单
 */
import { View, Text } from '@tarojs/components';
import React, { useEffect, useMemo, useState } from 'react';
import SFImage from '@/components/SFImage';
import SFTextOverflow from '@/components/SFTextOverflow';
import Checkbox from '@/components/base/Checkbox';
import InputNumber from '@/components/base/InputNumber';
import type { IEntrustedGoodsItemPopup } from '../../types';

interface IGoodsItem extends IEntrustedGoodsItemPopup {
  skuList: {
    checked: boolean;
    spec: string;
    goodAmount: number;
    quantity: number;
    canBuyCount: number;
    marketPrice: number;
    goodsConsignmentPrice: number;
  }[];
}

const GoodsItem: React.FC<{
  goodsItem: IGoodsItem;
  goodsIndex: number;
  onChangeItem: any;
  onSkuChange?: any;
  onSkuChangeCount: any;
}> = ({ goodsItem, goodsIndex, onChangeItem, onSkuChange, onSkuChangeCount }) => {
  // 去除字符串中的null和undefined
  const replaceEmpty = (content: string) => {
    return content.replace(/null|undefined/g, '');
  };

  return (
    goodsItem && (
      <View className="box-border flex flex-row w-full py-12 border-b-1px border-F3F5F7">
        <Checkbox
          className="w-20 h-20 mr-7"
          type="default"
          initIsChecked={(goodsItem as any).allChecked}
          checked={(goodsItem as any).allChecked}
          onChange={() => onChangeItem({ goodsItem, goodsIndex })}
        ></Checkbox>

        <View className="w-323">
          <View className="flex flex-row w-full">
            <View className="mr-12">
              <SFImage
                src={goodsItem.spuImageUrl}
                className="w-64 h-64"
                cdnWidth={64}
                mode="aspectFill"
              />
            </View>
            <View className="flex flex-col justify-between w-247">
              <SFTextOverflow
                content={goodsItem.brandEnName}
                line={1}
                className="w-full text-2C2A2D text-16"
              />
              <View className="flex flex-row w-full">
                <SFTextOverflow
                  content={replaceEmpty(`${goodsItem.brandName} ${goodsItem.goodsName}`)}
                  line={2}
                  className="w-247 text-2C2A2D text-14"
                  style={{ width: 220, color: '#2C2A2D', fontSize: 14 }}
                />
              </View>
            </View>
          </View>
          <View className="w-full mt-12">
            {goodsItem?.skuList?.length > 0 &&
              goodsItem?.skuList?.map((skuItem, skuIndex) => {
                return (
                  <View
                    key={skuIndex}
                    className="flex flex-row items-center justify-between w-full mb-8"
                  >
                    <View className="flex flex-row items-center">
                      <Checkbox
                        className="w-20 h-20 mr-4"
                        type="default"
                        initIsChecked={skuItem.checked}
                        checked={skuItem.checked}
                        onChange={() => onSkuChange({ skuIndex, goodsIndex })}
                      ></Checkbox>
                      <Text className="text-2C2A2D text-12">{skuItem.spec}</Text>
                    </View>
                    <View className="flex flex-row items-center">
                      <Text className="text-2C2A2D text-12">¥</Text>
                      <Text className="text-2C2A2D text-12">
                        {skuItem.goodsConsignmentPrice * skuItem.quantity}
                      </Text>
                    </View>
                    <View>
                      <InputNumber
                        value={skuItem.quantity}
                        onChange={quantity => onSkuChangeCount({ skuIndex, goodsIndex, quantity })}
                        min={1}
                        size={20}
                        max={skuItem.canBuyCount}
                      />
                    </View>
                  </View>
                );
              })}
          </View>
        </View>
      </View>
    )
  );
};

export default React.memo(GoodsItem);
