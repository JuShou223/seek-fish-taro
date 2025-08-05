/*
 * @Author: bruce
 * @Date: 2024-08-25 22:27:53
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/list/components/OrderListItem.tsx
 * @Description: 回收订单
 */
import React, { useMemo } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import { PAGE_TYPE_ENUM } from '@/pages/order/types/index';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { type IRecycleItem, RECYLE_ORDER_STATS_ENUM } from '@/pages/order/recycle/types/index';
import request from '@/utils/request';

interface IOrderListItemProp {
  orderItem: any;
  onCancel: any;
  onConfirm: any;
}

const OrderListItem: React.FC<IOrderListItemProp> = ({ orderItem, onCancel, onConfirm }) => {
  const handleRowClick = (row: IRecycleItem, e: any) => {
    e.stopPropagation?.();
    let url = `/pages/order/recycle/add/index?orderId=${orderItem.id}`;
    navigateTo({
      url,
    });
  };

  // 订单状态不同颜色
  const RenderStatusText = (item: IRecycleItem) => {
    const baseClass = 'font-semibold text-12';
    let newClass: string = baseClass;
    if (RECYLE_ORDER_STATS_ENUM.WAIT_RECEIVE === (item.orderState as any)) {
      newClass = `${baseClass} text-FF4848`;
    } else if (RECYLE_ORDER_STATS_ENUM.RECEIVED === (item.orderState as any)) {
      newClass = `${baseClass} text-6A6A6A`;
    } else {
      newClass = `${baseClass} text-2C2A2D`;
    }
    return (
      <View>
        <Text className={newClass}>{item.orderStateDesc}</Text>
      </View>
    );
  };

  const showPayBtn = useMemo(() => {
    if (!orderItem) return false;
    const { orderState }: any = orderItem;
    return orderState === RECYLE_ORDER_STATS_ENUM.WAIT_RECEIVE;
  }, [orderItem]);

  return (
    <View
      className="px-8 py-12 mt-12 bg-white box-borderw-full tap-white rounded-8"
      key={orderItem.id}
      hoverStyle={{ backgroundColor: '#efefef' }}
      onClick={e => handleRowClick(orderItem, e)}
    >
      <View className="box-border pb-8 ">
        <View className="flex flex-row justify-between">
          <View className="flex flex-row items-center mt-8 text-6A6A6A text-10">
            <Text>订单编号：</Text>
            <Text className="ml-8">{orderItem.recycleNo}</Text>
          </View>
          {RenderStatusText(orderItem)}
        </View>
        <View className="flex flex-row items-center mt-10">
          {orderItem?.goodsSpuAddDto?.skuList?.slice(0, 5).map((goodsItem, goodsIndex) => (
            <View className="relative" key={goodsIndex}>
              <SFImage
                src={goodsItem.skuImageUrl || orderItem?.goodsSpuAddDto?.spuImagesUrl[0]}
                className="mr-2 w-54 h-54"
                cdnWidth={54}
                mode="aspectFill"
              />
            </View>
          ))}
          {!orderItem?.goodsSpuAddDto && (
            <View className="relative flex flex-col items-center justify-center w-56 h-56 bg-F3F5F7">
              <SvgImage name="svg_empty_icon" className="h-24 mb-4 w-28" />
              <Text className="text-6A6A6A text-10">暂无图片</Text>
            </View>
          )}
          {orderItem?.goodsSpuAddDto?.skuList?.length > 5 && (
            <View className="flex items-center justify-center w-54 h-54">
              <Text className="text-6A6A6A text-12 lh-20">
                共 {orderItem?.goodsSpuAddDto?.skuList?.length || 0} 件
              </Text>
              <SvgImage name="svg_right-arrow" className="w-6 h-10 ml-8" />
            </View>
          )}
        </View>
        <View className="flex flex-row items-center justify-end mt-8">
          <Text className="mr-4 text-6A6A6A text-12">
            共&nbsp;{orderItem?.goodsSpuAddDto?.skuList?.length || 0}&nbsp;件商品
          </Text>
          <Text className="font-semibold text-2C2A2D text-12">合计</Text>
          <Text className="mr-2 font-semibold text-2C2A2D text-12">¥</Text>
          <Text className="font-semibold text-2C2A2D text-12">{orderItem.goodsAmount}</Text>
        </View>
      </View>
      {showPayBtn && (
        <View className="box-border w-full pt-12 border-t-1px">
          <View className="flex flex-row items-center justify-end">
            <View
              className="box-border flex flex-row items-center justify-center px-16 mr-16 bg-white border border-solid border-2C2A2D rounded-4 h-28"
              onClick={e => {
                e.stopPropagation?.();
                onCancel();
              }}
            >
              <Text className="font-medium text-2C2A2D text-14">取消</Text>
            </View>
            <View
              className="flex flex-row items-center justify-center bg-black w-74 rounded-4 h-28"
              onClick={e => {
                e.stopPropagation?.();
                onConfirm();
              }}
            >
              <Text className="font-medium text-white text-14">确认收货</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default OrderListItem;
