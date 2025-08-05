/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/aftersale/apply/components/GoodsItem.tsx
 * @Description: 受托单
 */
import { View, Text } from '@tarojs/components';
import React, { useEffect, useMemo, useState } from 'react';
import SFImage from '@/components/SFImage';
import SFTextOverflow from '@/components/SFTextOverflow';
import Checkbox from '@/components/base/Checkbox';
import InputNumber from '@/components/base/InputNumber';
import SvgImage from '@/components/base/SvgImage';
import { IRefundGoodsItemFrontend } from '../useApplyHook';

const GoodsItem: React.FC<{
  goodsItem: IRefundGoodsItemFrontend;
  goodsIndex: number;
  onChangeItem: any;
  onSkuChangeCount: any;
}> = ({ goodsItem, goodsIndex, onChangeItem, onSkuChangeCount }) => {
  // 去除字符串中的null和undefined
  const replaceEmpty = (content: string) => {
    return content.replace(/null|undefined/g, '');
  };

  return (
    goodsItem && (
      <View className="box-border flex flex-row items-center w-full py-12 border-b-1px border-F3F5F7">
        <Checkbox
          className="w-20 h-20 mr-7"
          type="default"
          initIsChecked={goodsItem.checked}
          checked={goodsItem.checked}
          onChange={() => onChangeItem({ goodsItem, goodsIndex })}
        ></Checkbox>

        <View className="flex flex-row items-center w-304">
          <View className="flex flex-row w-full">
            <View className="relative mr-8">
              <SFImage
                src={goodsItem.skuPic}
                className="w-57 h-57"
                cdnWidth={57}
                mode="aspectFill"
              />
              {goodsItem.isWyb === 1 && (
                <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
                  <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
                </View>
              )}
            </View>
            <View className="flex flex-col w-177">
              <SFTextOverflow
                content={goodsItem.brandNameEn}
                line={1}
                className="w-full text-2C2A2D text-16"
              />
              <View className="flex flex-row w-full">
                <SFTextOverflow
                  content={replaceEmpty(`${goodsItem.brandName} ${goodsItem.skuName}`)}
                  line={2}
                  className="w-177 text-2C2A2D text-14"
                  style={{ width: 177, color: '#2C2A2D', fontSize: 14 }}
                />
              </View>
            </View>
          </View>
          <View className="flex flex-col items-end justify-end">
            <View className="mb-4">
              <Text className="font-semibold text-black text-13">¥ {goodsItem.amount}</Text>
            </View>
            <View>
              <InputNumber
                value={goodsItem.newQuantity}
                onChange={val => onSkuChangeCount({ inputVal: val, goodsIndex })}
                min={1}
                size={20}
                max={goodsItem.quantity}
              />
            </View>
          </View>
        </View>
      </View>
    )
  );
};

export default React.memo(GoodsItem);
