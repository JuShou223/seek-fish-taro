/*
 * @Author: bruce
 * @Date: 2024-08-16 22:15:59
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/DetailGoodsItem.tsx
 * @Description: 订单详情顶部状态
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import OrderButtons from '@/pages/order/componnets/OrderButtons';
import { getIntAndDecimal } from '@/utils/tools';
import { navigateTo } from '@/utils/router';
import SFTextOverflow from '@/components/SFTextOverflow';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import type { IEntrustedGoodsItem } from '@/pages/order/entrusted/types';
import type { IGoodsItem } from '../types';
import { BTN_TYPE_ENUM, PAGE_TYPE_ENUM } from '../types';

interface IDetailGoodsItemProps {
  goodsItem: IGoodsItem | IEntrustedGoodsItem;
  btnType?: BTN_TYPE_ENUM;
  showButton?: boolean;
  showPrice?: boolean;
  showQuantity?: boolean;
  openPricePopup?: any;
  setPopupType?: any;
  disabledJump?: boolean;
}

const DetailGoodsItem: React.FC<IDetailGoodsItemProps> = ({
  goodsItem,
  btnType,
  showButton = true,
  showPrice = true,
  showQuantity = true,
  openPricePopup,
  setPopupType,
  disabledJump = false,
}) => {
  const { params } = Taro.useRouter();

  const gotoGoodsDetail = () => {
    if (disabledJump) return;
    navigateTo({
      url: `/pages/goods/detail/index?id=${goodsItem.spuId}`,
    });
  };

  // 去除字符串中的null和undefined
  const replaceEmpty = (content: string) => {
    return content.replace(/null|undefined/g, '');
  };

  const isPurchaseOrderPage = useMemo(() => {
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  const isSaleOrderPage = useMemo(() => {
    return Number(params?.orderPageType) === PAGE_TYPE_ENUM.SALE_ORDER;
  }, [params]);

  return (
    <View className="box-border pb-8">
      <View
        className="box-border flex flex-row justify-between py-6"
        onClick={() => gotoGoodsDetail()}
      >
        <View className="relative w-57 h-57">
          {goodsItem.isWyb === 1 && (
            <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
              <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
            </View>
          )}
          {Number(goodsItem.isConsignment) === 1 && isSaleOrderPage && (
            <View className="absolute top-0 right-0 flex w-12 h-12 z-1">
              <SvgImage name="svg_order_consignment" className="w-12 h-12" />
            </View>
          )}
          <SFImage src={goodsItem.skuPic} className="w-57 h-57" cdnWidth={57} mode="aspectFill" />
        </View>
        <View className="ml-8 w-279">
          <View className="flex flex-row items-center justify-between w-full">
            <View className="w-200">
              <SFTextOverflow
                content={goodsItem.brandNameEn}
                line={1}
                className="w-full text-2C2A2D text-14"
              />
            </View>

            {showPrice && (
              <View className="flex flex-row items-end justify-end font-semibold text-000 text-12">
                <Text className="mr-4">¥</Text>
                <Text>{getIntAndDecimal(goodsItem.price)[0]}</Text>
                <Text className="text-10">{getIntAndDecimal(goodsItem.price)[1]}</Text>
              </View>
            )}
          </View>
          <View className="flex flex-row justify-between w-full mb-4">
            <SFTextOverflow
              content={replaceEmpty(`${goodsItem.brandName} ${goodsItem.skuName}`)}
              line={1}
              className="w-220 text-2C2A2D text-10"
              style={{ width: 220, color: '#2C2A2D', fontSize: 10 }}
            />
            {showQuantity && <Text className="text-979797 text-12">x{goodsItem.quantity}</Text>}
          </View>
          {goodsItem.skuProperties && (
            <View className="flex flex-row justify-between w-full mb-4">
              <Text className="text-2C2A2D text-10">{goodsItem.skuProperties}</Text>
            </View>
          )}
          {!isPurchaseOrderPage && goodsItem.skuCode && (
            <View className="flex flex-row justify-between w-full mb-4">
              <Text className="text-2C2A2D text-10">{goodsItem.skuCode}</Text>
            </View>
          )}
          {showButton && (
            <OrderButtons
              className="px-12 py-4 text-10 rounded-4"
              orderItem={goodsItem as IGoodsItem}
              onlyOne
              outBtnStyle="line"
              btnType={btnType}
              openPricePopup={openPricePopup}
              setPopupType={setPopupType}
              openAddressPopup={() => {}}
            />
          )}
        </View>
      </View>
      {isSaleOrderPage && goodsItem.consignmentCode && (
        <View className="w-full mt-4">
          <View className="flex flex-row items-center w-full">
            <View className="mr-8">
              <Text className="font-medium text-2C2A2D text-10">寄售方</Text>
            </View>
            <View>
              <Text className="text-2C2A2D text-10">{goodsItem.consignmentStoreName}</Text>
            </View>
          </View>
          <View className="flex flex-row items-center justify-between w-full mt-4">
            <View className="flex flex-row items-center w-130">
              <View className="mr-8">
                <Text className="font-medium text-2C2A2D text-10">寄售价</Text>
              </View>
              <View>
                <Text className="text-2C2A2D text-10">¥{goodsItem.goodsConsignmentPrice}</Text>
              </View>
            </View>
            <View className="flex flex-row items-center justify-end w-130">
              <View className="mr-8">
                <Text className="font-medium text-2C2A2D text-10">寄售码</Text>
              </View>
              <View>
                <Text className="text-2C2A2D text-10">{goodsItem.consignmentCode}</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(DetailGoodsItem);
