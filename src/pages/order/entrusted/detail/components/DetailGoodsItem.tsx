/*
 * @Author: bruce
 * @Date: 2024-08-16 22:15:59
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/detail/components/DetailGoodsItem.tsx
 * @Description: 受托结算/寄售结算订单头部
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
import type { IEntrustedGoodsItem } from '../../types';

interface IDetailGoodsItemProps {
  goodsItem: IEntrustedGoodsItem;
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

  // 是否修改过价格
  const isChangePrice = useMemo(() => {
    return goodsItem.consignmentAmount !== goodsItem.goodAmount;
  }, [goodsItem]);

  const changePrice = (e: any) => {
    e.stopPropagation?.();
    Taro.showModal({
      title: '提示',
      content: '请与寄售方充分沟通后，再修改寄售价。价格变动将会展示在订单中', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      success(result) {
        if (result.confirm) {
          setTimeout(
            () => {
              openPricePopup();
            },
            isRN ? 700 : 0,
          );
        }
      },
    });
  };

  const removeGoodsItem = (item: any) => {
    Taro.showModal({
      title: '移除商品',
      content: '是否确定移除该商品', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      success(result) {
        if (result.confirm) {
          onRemove({ goodsItem: item });
        }
      },
    });
  };

  return (
    <View className="box-border py-6">
      <View className="flex flex-row justify-between">
        <View className="relative w-57 h-57">
          {goodsItem.isWyb === 1 && (
            <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
              <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
            </View>
          )}
          <SFImage src={goodsItem.skuPic} className="w-57 h-57" cdnWidth={57} mode="aspectFill" />
        </View>
        <View className={classNames('ml-8', isCreated ? 'w-263' : 'w-279')}>
          <View className="flex flex-row items-center justify-between">
            <View className="w-170">
              <SFTextOverflow
                content={goodsItem.brandNameEn}
                line={1}
                className="w-full text-2C2A2D text-14"
                style={{ width: 170, color: '#2C2A2D', fontSize: 14 }}
              />
            </View>

            {showPrice && (
              <View className="flex flex-row items-center justify-end font-semibold text-000 text-12 ">
                <Text className="mr-4">¥</Text>
                <Text>{getIntAndDecimal(goodsItem.goodAmount)[0]}</Text>
                <Text className="text-10">{getIntAndDecimal(goodsItem.goodAmount)[1]}</Text>
              </View>
            )}
          </View>
          <View className="flex flex-row items-center">
            <SFTextOverflow
              content={replaceEmpty(
                `${goodsItem.brandName} ${goodsItem.skuName} ${goodsItem.goodsName}`,
              )}
              line={1}
              className="w-220 text-2C2A2D text-10"
              style={{ width: 220, color: '#2C2A2D', fontSize: 10 }}
            />
          </View>
          <View className="flex flex-row items-center justify-between mb-4">
            {goodsItem.spec && (
              <View className="w-full">
                <Text className="text-2C2A2D text-12">{goodsItem.spec}</Text>
              </View>
            )}
            {showQuantity && (
              <View className="flex flex-row items-center justify-end w-full">
                <Text className="text-979797 text-12">x{goodsItem.quantity}</Text>
              </View>
            )}
          </View>

          {goodsItem.skuProperties && (
            <View className="flex flex-row justify-between w-full mb-4">
              <Text className="text-2C2A2D text-10">{goodsItem.skuProperties}</Text>
            </View>
          )}
          {goodsItem.skuCode && (
            <View className="flex flex-row justify-between w-full mb-4">
              <Text className="text-2C2A2D text-10">{goodsItem.skuCode}</Text>
            </View>
          )}
        </View>
      </View>
      {goodsItem.consignmentAmount !== goodsItem.goodAmount && (
        <View className="box-border flex flex-row items-center p-8 mt-8 mb-8 bg-FFF7E8">
          <View className="mb-4 mr-8 w-13 h-13">
            <SvgImage name="svg_order_price_notice" className="w-full h-full" />
          </View>
          <View>
            <Text className="text-12 text-FF7D00">
              受托方将寄售结算价由￥{goodsItem.consignmentAmount}改为￥{goodsItem.goodAmount}
            </Text>
          </View>
        </View>
      )}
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
            onClick={changePrice}
          >
            <Text className="font-medium text-2C2A2D text-10">改价</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(DetailGoodsItem);
