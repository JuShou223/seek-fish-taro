/*
 * @Author: bruce
 * @Date: 2024-10-09 08:13:01
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/OrderCard.tsx
 * @Description: 商品卡片
 */
import { View, Text, Image, Input, Textarea, ScrollView, Video } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { sendMessage } from '@/libs/openim/index';
import { useMessageStore } from '@/store/message';
import request from '@/utils/request';
import type { IOrderListItem, PAGE_TYPE_ENUM } from '@/pages/order/types/index';

interface IProps {
  orderInfo: any;
  transProp: {
    skuPic: string;
    amount: string;
    orderNo: string;
    orderItemDtoList: string;
    id: string;
    orderPageType: PAGE_TYPE_ENUM;
  };
  onClose: any;
  sendOrderCard: any;
}

const OrderCard: React.FC<IProps> = ({ orderInfo, transProp, onClose, sendOrderCard }) => {
  return (
    transProp.orderNo && (
      <View className="box-border flex flex-row w-full px-16 bg-F3F5F7 h-96">
        <View className="box-border relative flex flex-row items-center w-full p-12 bg-white rounded-4 h-80">
          <View
            className="absolute z-50 flex flex-row items-center justify-center w-24 h-24 top-7 right-10 tap right-12"
            hoverStyle={{ opacity: 0.7 }}
            onClick={onClose}
          >
            <SvgImage name="svg_close-small" className="w-12 h-12" />
          </View>
          <View className="relative w-56 h-56 mr-8">
            <SFImage
              src={transProp.skuPic}
              className="w-56 h-56 rounded-4"
              cdnWidth={56}
              mode="aspectFill"
            />
          </View>
          <View className="flex flex-col justify-between h-full">
            <Text className="text-black text-12">订单编号 {transProp.orderNo}</Text>
            <View className="flex flex-row items-center justify-between w-255">
              <View className="flex flex-row items-center text-6A6A6A text-10">
                <Text className="mr-2">共{transProp.orderItemDtoList?.length}件商品</Text>
                <Text>总金额 ¥{transProp.amount}</Text>
              </View>
              <View
                className="flex flex-row items-center justify-center w-36 h-19 bg-F8BF82 rounded-4"
                onClick={() =>
                  sendOrderCard({
                    skuPic: transProp.skuPic,
                    orderNo: transProp.orderNo,
                    orderItemDtoList: transProp.orderItemDtoList,
                    amount: transProp.amount,
                    id: transProp.id,
                    orderPageType: transProp.orderPageType,
                  })
                }
              >
                <Text className="font-medium text-2C2A2D text-10">发送</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    )
  );
};

export default React.memo(OrderCard);
