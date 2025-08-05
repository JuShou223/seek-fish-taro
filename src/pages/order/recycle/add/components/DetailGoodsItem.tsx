/*
 * @Author: bruce
 * @Date: 2024-08-16 22:15:59
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/add/components/DetailGoodsItem.tsx
 * @Description: 标准组件，可直接复用
 */
import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { getIntAndDecimal } from '@/utils/tools';
import SFTextOverflow from '@/components/SFTextOverflow';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { isRN } from '@/utils/platform';
import classNames from 'classnames';
import type { IRecycleItem } from '../../types';

type IGoodsItem = any;

interface IDetailGoodsItemProps {
  goodsItem: any;
  length: number;
  index: number;
  showButton?: boolean;
  showPrice?: boolean;
  showQuantity?: boolean;
  showRemoveBtn?: boolean;
  isCreated?: boolean;
  openPricePopup?: any;
  onRemove?: any;
}

const DetailGoodsItem: React.FC<IDetailGoodsItemProps> = ({
  goodsItem,
  length = 1,
  index = 0,
  showButton = true,
  showPrice = true,
  showQuantity = true,
  showRemoveBtn = false,
  isCreated = false,
  openPricePopup,
  onRemove,
}) => {
  // 去除字符串中的null和undefined
  const replaceEmpty = (content: string) => {
    return content.replace(/null|undefined/g, '');
  };

  const changePrice = (e: any, item: IGoodsItem) => {
    e.stopPropagation?.();
    openPricePopup(item);
  };

  const removeGoodsItem = (item: IGoodsItem) => {
    onRemove({ goodsItem: item });
  };

  return (
    <View className="box-border py-6">
      <View className="flex flex-row justify-between">
        <View className="relative w-57 h-57">
          <SFImage
            src={goodsItem.skuImageUrl || goodsItem.spuImageUrl}
            className="w-57 h-57"
            cdnWidth={57}
            mode="aspectFill"
          />
        </View>
        <View className={classNames('ml-8', 'w-279')}>
          <View className="flex flex-row items-center justify-between">
            <View className="w-200">
              <SFTextOverflow
                content={goodsItem.goodsName}
                line={1}
                className="w-full break-all text-2C2A2D text-14"
                style={{ width: 200, color: '#2C2A2D', fontSize: 14 }}
              />
            </View>

            {showPrice && (
              <View className="flex flex-row items-center justify-end font-semibold text-000 text-12 ">
                <Text className="mr-4">¥</Text>
                <Text>{getIntAndDecimal(goodsItem.costPrice)[0]}</Text>
                <Text className="text-10">{getIntAndDecimal(goodsItem.costPrice)[1]}</Text>
              </View>
            )}
          </View>
          <View className="flex flex-row items-center justify-between mb-4">
            {goodsItem.spec && (
              <View className="w-full">
                <Text className="text-2C2A2D text-12">{goodsItem.spec}</Text>
              </View>
            )}
            <View className="flex flex-row items-center justify-end w-full">
              <Text className="text-979797 text-12">x1</Text>
            </View>
          </View>
        </View>
      </View>
      {showButton && (
        <View className="flex flex-row items-center justify-end">
          {showRemoveBtn && (
            <View
              className="box-border flex flex-row items-center justify-center px-12 mr-12 border border-solid rounded-4 h-28 border-BDC5CD"
              onClick={() => {
                removeGoodsItem(goodsItem);
              }}
            >
              <Text className="font-medium text-2C2A2D text-10">移除</Text>
            </View>
          )}
          <View
            className="box-border flex flex-row items-center justify-center px-12 border border-solid rounded-4 h-28 border-BDC5CD"
            onClick={e => {
              changePrice(e, goodsItem);
            }}
          >
            <Text className="font-medium text-2C2A2D text-10">改价</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(DetailGoodsItem);
