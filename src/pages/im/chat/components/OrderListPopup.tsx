/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/OrderListPopup.tsx
 * @Description: 改价弹窗
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SFSort from '@/components/SFSort';
import classNames from 'classnames';
import SFTextOverflow from '@/components/SFTextOverflow';
import SFImage from '@/components/SFImage';
import ChatOrderItem from './ChatOrderItem';
import SvgImage from '@/components/base/SvgImage';

interface IOrderListPopupProps {
  show: boolean;
  orderList: any[];
  onClose: any;
  onChange: any;
  curIndex: number;
  onSendOrderMsg: any;
  sortData: any[];
  onScrollToLower: any;
}

const OrderListPopup: React.FC<IOrderListPopupProps> = ({
  orderList,
  show = false,
  curIndex,
  onChange,
  onClose,
  onSendOrderMsg,
  sortData,
  onScrollToLower,
}) => {
  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(600, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const curVal = useMemo(() => {
    return sortData[curIndex].value;
  }, [sortData, curIndex]);

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View className="flex flex-row items-center justify-center w-full h-44">
        <Text className="font-medium text-18 text-2C2A2D">选择商品</Text>
      </View>
      <View className="box-border w-full bg-white">
        <SFSort
          className={classNames('px-16 box-inner h-36')}
          list={sortData}
          initActive={curIndex}
          onChange={onChange}
        />
        {orderList.length > 0 && (
          <ScrollView
            className="w-full"
            scrollY
            enhanced
            showScrollbar={false}
            style={{ height: 500 }}
            // @ts-ignore
            showsVerticalScrollIndicator={false}
            onScrollToLower={onScrollToLower}
          >
            <View className="box-border w-full px-16">
              {orderList.map(item => {
                return (
                  <ChatOrderItem
                    orderItem={item}
                    pageType={curVal}
                    key={item.id}
                    onSendOrderMsg={onSendOrderMsg}
                  />
                );
              })}
            </View>
          </ScrollView>
        )}
        {orderList.length === 0 && (
          <View className="flex flex-col items-center justify-center w-full h-500">
            <SvgImage name="svg_order_empty-order" className="w-62 h-79" />
            <Text className="font-medium text-black text-18 mt-12">暂无订单</Text>
          </View>
        )}
      </View>
    </FloatLayout>
  );
};

export default React.memo(OrderListPopup);
