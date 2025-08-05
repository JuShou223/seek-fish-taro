/*
 * @Author: bruce
 * @Date: 2024-08-16 22:15:59
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/ChatOrderItem.tsx
 * @Description: 标准组件，可直接复用
 */
import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import OrderListItem from '@/pages/order/list/components/OrderListItem';
import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import { IOrderListItem, PAGE_TYPE_ENUM, PURCHASE_ORDER_STATS_ENUM } from '@/pages/order/types';

interface IProps {
  orderItem: any;
  pageType: PAGE_TYPE_ENUM;
  onSendOrderMsg: any;
}

const ChatOrderItem: React.FC<IProps> = ({ orderItem, pageType, onSendOrderMsg }) => {
  const RenderStatusText = (item: IOrderListItem) => {
    const baseClass = 'font-semibold text-12';
    let newClass: string = baseClass;
    if (
      [
        PURCHASE_ORDER_STATS_ENUM.PendingPayment,
        PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
        PURCHASE_ORDER_STATS_ENUM.PendingShipment,
      ].includes(item.orderState)
    ) {
      newClass = `${baseClass} text-F15D5D`;
    } else {
      newClass = `${baseClass} text-6A6A6A`;
    }
    return (
      <View>
        <Text className={newClass}>{item.orderStateName}</Text>
      </View>
    );
  };

  return (
    <View className="box-border py-8 border-b-1px border-F3F5F7">
      <View
        className="box-border w-full bg-white tap-white rounded-8"
        key={orderItem.orderNo}
        hoverStyle={{ backgroundColor: '#efefef' }}
      >
        <View className="'box-border pb-8'">
          <View className="flex flex-row justify-between">
            <View className="">
              <View className="flex flex-row items-center mt-8 text-6A6A6A text-10">
                <Text>订单编号：</Text>
                <Text className="ml-8">{orderItem.orderNo}</Text>
              </View>
            </View>
            {RenderStatusText(orderItem)}
          </View>
          <View className="flex flex-row items-center mt-10">
            {orderItem.orderItemDtoList?.slice(0, 5).map(goodsItem => (
              <View className="relative" key={goodsItem.id}>
                {Number(goodsItem.isWyb) === 1 && (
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
            {orderItem.orderItemDtoList?.length > 5 && (
              <View className="flex items-center justify-center w-54 h-54">
                <Text className="text-6A6A6A text-12 lh-20">
                  共{orderItem.orderItemDtoList.length}件
                </Text>
                <SvgImage name="svg_right-arrow" className="w-6 h-10 ml-8" />
              </View>
            )}
          </View>
          <View className="flex flex-row items-center mt-8">
            <Text className="mr-4 text-6A6A6A text-12">
              共{orderItem.orderItemDtoList?.length}件商品
            </Text>
            <Text className="font-semibold text-2C2A2D text-12">合计 ￥{orderItem.amount}</Text>
          </View>
        </View>
      </View>
      <View className="flex flex-row justify-end w-full mt-4">
        <View
          className="flex flex-row items-center justify-center w-32 border border-solid border-F8BF82 rounded-4"
          onClick={() =>
            onSendOrderMsg({
              ...orderItem,
              skuPic: orderItem?.orderItemDtoList[0]?.skuPic || '',
              orderPageType: Number(pageType),
            })
          }
        >
          <Text className="font-medium text-F8BF82 text-10">发送</Text>
        </View>
      </View>
    </View>
  );
};

export default React.memo(ChatOrderItem);
