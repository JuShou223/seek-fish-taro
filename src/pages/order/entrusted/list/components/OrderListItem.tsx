/*
 * @Author: bruce
 * @Date: 2024-08-25 22:27:53
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/list/components/OrderListItem.tsx
 * @Description: 受托订单/寄售订单
 */
import React, { useMemo } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import { PAGE_TYPE_ENUM } from '@/pages/order/types/index';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import OrderButtons from '../../../componnets/OrderButtons';
import type { IEntrustedOrderListItem } from '../../types/index';
import { ENTRUSTED_ORDER_STATS_ENUM } from '../../types/index';

interface IOrderListItemProp {
  orderItem: IEntrustedOrderListItem;
  orderType: PAGE_TYPE_ENUM;
  openPayPopup?: any;
  refreshOrder?: any;
  transProps?: any;
}

const OrderListItem: React.FC<IOrderListItemProp> = ({
  orderItem,
  orderType = PAGE_TYPE_ENUM.ENTRUST_ORDER,
  openPayPopup,
  refreshOrder,
  transProps,
}) => {
  const handleRowClick = (row: IEntrustedOrderListItem, e: any) => {
    e.stopPropagation?.();
    let url = '';
    // 受托结算订单
    if (orderType === PAGE_TYPE_ENUM.ENTRUST_ORDER) {
      url = `/pages/order/entrusted/detail/index?commissionOrderNo=${row.commissionOrderNo}`;
    }

    // 寄售结算订单
    if (orderType === PAGE_TYPE_ENUM.CONSIGN_ORDER) {
      url = `/pages/order/consign/detail/index?id=${row.id}`;
    }
    navigateTo({
      url,
    });
  };

  const startPay = (e: any) => {
    e?.stopPropagation?.();
    openPayPopup({ data: orderItem });
  };

  // 订单状态不同颜色
  const RenderStatusText = (item: IEntrustedOrderListItem) => {
    const baseClass = 'font-semibold text-12';
    let newClass: string = baseClass;
    if (ENTRUSTED_ORDER_STATS_ENUM.Unsettled === (item.orderState as any)) {
      newClass = `${baseClass} text-FF4848`;
    } else if (ENTRUSTED_ORDER_STATS_ENUM.Settled === (item.orderState as any)) {
      newClass = `${baseClass} text-6A6A6A`;
    } else {
      newClass = `${baseClass} text-2C2A2D`;
    }
    return (
      <View>
        <Text className={newClass}>{item.orderStateName}</Text>
      </View>
    );
  };

  // 订单文案显示
  const renderOrderPayText = (item: IEntrustedOrderListItem) => {
    if (!item) return;
    let text = '合计';
    return text;
  };

  const gotoStore = (item: IEntrustedOrderListItem, e: any) => {
    e.stopPropagation?.();
    const storeId = transProps?.consignmentStoreId
      ? item[transProps?.consignmentStoreId]
      : item.consignmentStoreId;
    navigateTo({
      url: `/pages/goods/shop/index?id=${storeId}`,
    });
  };

  const showPayBtn = useMemo(() => {
    if (!orderItem) return false;
    const { orderState }: any = orderItem;
    return orderState === ENTRUSTED_ORDER_STATS_ENUM.Unsettled;
  }, [orderItem]);

  return (
    <View
      className="box-border w-full px-8 py-12 mt-12 bg-white tap-white rounded-8"
      key={orderItem.commissionOrderNo}
      hoverStyle={{ backgroundColor: '#efefef' }}
      onClick={e => handleRowClick(orderItem, e)}
    >
      <View className="box-border pb-8 ">
        <View className="flex flex-row justify-between">
          <View className="">
            <View className="flex flex-row items-center" onClick={e => gotoStore(orderItem, e)}>
              <Image
                src={
                  transProps?.consignmentLogo
                    ? orderItem[transProps?.consignmentLogo]
                    : orderItem.consignmentLogo
                }
                className="w-24 h-24 mr-8 rounded-full"
              />
              <Text className="mt-2 mr-8">
                {transProps?.consignmentStoreName
                  ? orderItem[transProps?.consignmentStoreName]
                  : orderItem.consignmentStoreName}
              </Text>
              <SvgImage name="svg_right-arrow" className="h-12 w-7" />
            </View>
            <View className="flex flex-row items-center mt-8 text-6A6A6A text-10">
              <View className="flex flex-row items-center ">
                <Text className="font-medium text-2C2A2D text-10">订单编号：</Text>
                <Text className="ml-4 text-6A6A6A text-10">
                  {transProps?.commissionOrderNo
                    ? orderItem[transProps?.commissionOrderNo]
                    : orderItem.commissionOrderNo}
                </Text>
              </View>
              {Boolean(orderItem.isWyStore) && (
                <View className="flex flex-row items-center ml-8">
                  <Text className="font-medium text-2C2A2D text-10">订单来源：</Text>
                  <View className="ml-4">
                    <Text className="text-6A6A6A text-10">物鱼店铺</Text>
                  </View>
                </View>
              )}
            </View>
          </View>
          {RenderStatusText(orderItem)}
        </View>
        <View className="flex flex-row items-center mt-10">
          {orderItem.commissionOrderItemDtoList?.slice(0, 5).map(goodsItem => (
            <View className="relative" key={goodsItem.id}>
              {goodsItem.isWyb === 1 && (
                <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
                  <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
                </View>
              )}
              <SFImage
                src={goodsItem.skuPic}
                className="mr-2 w-54 h-54"
                cdnWidth={54}
                mode="aspectFill"
              />
            </View>
          ))}
          {orderItem.commissionOrderItemDtoList?.length > 5 && (
            <View className="flex flex-row items-center justify-center w-54 h-54">
              <Text className="text-6A6A6A text-12 lh-20">
                共 {orderItem.commissionOrderItemDtoList.length} 件
              </Text>
              <SvgImage name="svg_right-arrow" className="w-6 h-10 ml-8" />
            </View>
          )}
        </View>
        <View className="flex flex-row items-center justify-end mt-8">
          <Text className="mr-4 text-6A6A6A text-12">
            共&nbsp;{orderItem.commissionOrderItemDtoList?.length}&nbsp;件商品
          </Text>
          <Text className="font-semibold text-2C2A2D text-12">{renderOrderPayText(orderItem)}</Text>
          <Text className="mr-2 font-semibold text-2C2A2D text-12">¥</Text>
          <Text className="font-semibold text-2C2A2D text-12">
            {transProps?.commissionAmount
              ? orderItem[transProps?.commissionAmount]
              : orderItem.commissionAmount}
          </Text>
        </View>
      </View>
      {showPayBtn && (
        <View className="box-border w-full pt-12 border-t-1px">
          <View className="flex flex-row items-center justify-end">
            <View
              className="flex flex-row items-center justify-center bg-black w-74 rounded-4 h-28"
              onClick={startPay}
            >
              <Text className="font-medium text-white text-14">去付款</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default OrderListItem;
