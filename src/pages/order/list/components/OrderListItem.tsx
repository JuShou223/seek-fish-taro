/*
 * @Author: bruce
 * @Date: 2024-08-25 22:27:53
 * @FilePath: /seek-fish-taro/src/pages/order/list/components/OrderListItem.tsx
 * @Description: 售卖订单&采购订单
 */
import React, { useMemo } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import {
  IAfterSaleTypes,
  PAGE_TYPE_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  REFUND_STATS_ENUM,
} from '@/pages/order/types/index';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { splitTextByNumber } from '@/utils/tools';
import LogisticInfo from '../../componnets/LogisticInfo';
import OrderButtons from '../../componnets/OrderButtons';
import type { IOrderListItem } from '../../types';

interface IOrderListItemProp {
  orderItem: IOrderListItem;
  curState?: string;
  setPopupType: any;
  openPayPopup: any;
  refreshOrder?: any;
  openAddressPopup?: any;
  handleRefund?: any;
  handleReceipt?: any;
  viewRefundDetailPage?: any;
}

const OrderListItem: React.FC<IOrderListItemProp> = ({
  orderItem,
  curState,
  setPopupType,
  openPayPopup,
  refreshOrder,
  openAddressPopup,
  handleRefund,
  handleReceipt,
  viewRefundDetailPage,
}) => {
  const { params } = Taro.useRouter();

  // 采购订单
  const isPurchaseOrderPage = useMemo(() => {
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  // 售卖订单
  const isSaleOrderPage = useMemo(() => {
    return Number(params?.orderPageType) === PAGE_TYPE_ENUM.SALE_ORDER;
  }, [params]);

  const handleRowClick = (row: IOrderListItem, e: any) => {
    e.stopPropagation?.();
    navigateTo({
      url: `/pages/order/detail/index?id=${row.id}&status=${row.orderState}&orderPageType=${params?.orderPageType || 1}`,
    });
  };

  const isAfterSale = useMemo(() => {
    return curState === PURCHASE_ORDER_STATS_ENUM.AfterSales;
  }, [orderItem]);

  // 订单状态不同颜色
  const RenderStatusText = (item: IOrderListItem) => {
    const baseClass = 'font-semibold text-12';
    let newClass: string = baseClass;
    if (
      [
        PURCHASE_ORDER_STATS_ENUM.PendingPayment,
        PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
        PURCHASE_ORDER_STATS_ENUM.PendingShipment,
        PURCHASE_ORDER_STATS_ENUM.AfterSales,
      ].includes(item.orderState)
    ) {
      newClass = `${baseClass} text-F15D5D`;
    } else {
      newClass = item.tradeOrderRefundDto ? `${baseClass} text-F15D5D` : `${baseClass} text-6A6A6A`;
    }

    const showSubtitle = useMemo(() => {
      return (
        [
          PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
          PURCHASE_ORDER_STATS_ENUM.PendingShipment,
        ].includes(item.orderState) && item.tradeOrderRefundDto
      );
    }, [item]);

    return (
      <View className="flex flex-row items-center">
        <Text className={newClass}>
          {item.orderState === PURCHASE_ORDER_STATS_ENUM.AfterSales
            ? item?.tradeOrderRefundDto?.refundSceneDesc
            : item.orderStateName}
        </Text>
        {showSubtitle && (
          <Text className={newClass}>({item.tradeOrderRefundDto.refundSceneDesc})</Text>
        )}
      </View>
    );
  };

  const renderRefundDetail = rInfo => {
    const gotoReturnDetail = e => {
      e.stopPropagation?.();
      viewRefundDetailPage({
        orderPageType: Number(params?.orderPageType),
        orderNo: orderItem.orderNo,
        id: orderItem.id,
        refundNo: rInfo.refundNo,
        buyerId: orderItem.buyerId,
        sellerId: orderItem.sellerId,
        refundState: rInfo.refundState,
      });
    };
    return (
      <View
        className="box-border flex flex-row items-center w-full h-32 px-8 mt-8 bg-F3F5F7 rounded-4"
        onClick={gotoReturnDetail}
      >
        <View className="mr-12">
          <Text className="font-medium text-FF4848 text-12">{rInfo.refundStateDesc}</Text>
        </View>
        <View className="flex flex-row items-center">
          <Text className="font-medium text-6A6A6A text-12">
            {splitTextByNumber(rInfo.refundDesc)[0]}
          </Text>
          {rInfo.refundState === REFUND_STATS_ENUM.completed && (
            <Text className="font-medium text-FF4848 text-12">
              {splitTextByNumber(rInfo.refundDesc)[1]}
            </Text>
          )}
          {rInfo.refundState === REFUND_STATS_ENUM.completed && (
            <Text className="font-medium text-6A6A6A text-12">
              {splitTextByNumber(rInfo.refundDesc)[2]}
            </Text>
          )}
        </View>
      </View>
    );
  };

  // 订单文案显示
  const renderOrderPayText = (item: IOrderListItem) => {
    if (!item) return;
    return '合计';
  };

  const gotoStore = (item: IOrderListItem, e: any) => {
    e.stopPropagation?.();
    navigateTo({
      url: `/pages/goods/shop/index?id=${isPurchaseOrderPage ? item.storeId : item.buyerStoreId}`,
    });
  };

  return (
    <View
      className="box-border w-full px-8 py-12 mt-12 bg-white tap-white rounded-8"
      key={orderItem.orderNo}
      hoverStyle={{ backgroundColor: '#efefef' }}
      onClick={e => handleRowClick(orderItem, e)}
    >
      <View className="box-border pb-8 border-b-1px">
        <View className="flex flex-row justify-between">
          <View className="">
            <View className="flex flex-row items-center" onClick={e => gotoStore(orderItem, e)}>
              <Image
                src={isPurchaseOrderPage ? orderItem.sellerLogo : orderItem.buyerStoreLogo!}
                className="w-24 h-24 mr-8 rounded-full"
              />
              <Text className="mt-2">
                {isPurchaseOrderPage ? orderItem.sellerName : orderItem.buyerStoreName}
              </Text>
            </View>
          </View>
          {RenderStatusText(orderItem)}
        </View>
        <View className="flex flex-row items-center mt-8 text-6A6A6A text-10">
          <Text>订单编号：</Text>
          <Text className="ml-8">
            {isAfterSale ? orderItem.tradeOrderRefundDto?.refundNo : orderItem.orderNo}
          </Text>
        </View>
        <View className="flex flex-row items-center mt-10">
          {orderItem.orderItemDtoList?.slice(0, 5).map(goodsItem => (
            <View className="relative" key={goodsItem.id}>
              {Number(goodsItem.isWyb) === 1 && (
                <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
                  <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
                </View>
              )}

              {Number(goodsItem.isConsignment) === 1 && isSaleOrderPage && (
                <View className="absolute top-0 right-0 flex w-12 h-12 z-1">
                  <SvgImage name="svg_order_consignment" className="w-12 h-12" />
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
          {orderItem.orderItemDtoList?.length > 5 && (
            <View className="flex flex-row items-center justify-center w-54 h-54">
              <Text className="text-6A6A6A text-12 lh-20">
                共{orderItem.orderItemDtoList.length}件
              </Text>
              <SvgImage name="svg_right-arrow" className="w-6 h-10 ml-8" />
            </View>
          )}
        </View>
        <View className="flex flex-row items-center justify-end mt-8">
          <Text className="mr-4 text-6A6A6A text-12">
            共{orderItem.orderItemDtoList?.length}件商品
          </Text>
          <Text className="font-semibold text-2C2A2D text-12">
            {renderOrderPayText(orderItem)}￥{orderItem.amount}
          </Text>
        </View>
        {curState === PURCHASE_ORDER_STATS_ENUM.AfterSales &&
          orderItem.tradeOrderRefundDto &&
          renderRefundDetail(orderItem.tradeOrderRefundDto)}
      </View>

      {[PURCHASE_ORDER_STATS_ENUM.PendingReceipt, PURCHASE_ORDER_STATS_ENUM.Received].includes(
        orderItem.orderState as PURCHASE_ORDER_STATS_ENUM,
      ) && <LogisticInfo info={orderItem} />}

      <View className="w-full mt-12">
        <OrderButtons
          orderItem={orderItem}
          className="box-border px-16 h-28 rounded-4 text-14 "
          setPopupType={data => setPopupType({ item: orderItem, ...data })}
          openPayPopup={data => openPayPopup({ item: orderItem, ...data })}
          openAddressPopup={data => openAddressPopup({ item: orderItem, ...data })}
          refreshOrder={refreshOrder}
          handleRefund={handleRefund}
          handleReceipt={handleReceipt}
        />
      </View>
    </View>
  );
};

export default OrderListItem;
