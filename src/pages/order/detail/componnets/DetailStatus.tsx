/*
 * @Author: bruce
 * @Date: 2024-08-16 22:15:59
 * @FilePath: /seek-fish-taro/src/pages/order/detail/componnets/DetailStatus.tsx
 * @Description: 订单详情顶部状态
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { PURCHASE_ORDER_STATS_ENUM } from '@/pages/order/types/index';
import SvgImage from '@/components/base/SvgImage';
import CountDown from '../../componnets/CountDown';
import { useOrderRelationInfoHook } from '../../hooks/useOrderRelationInfoHook';

const DetailStatus: React.FC<any> = ({ detailInfo }) => {
  // key对应订单状态，与relationStatusList对应
  const enumStatusColor: any = {};
  enumStatusColor[PURCHASE_ORDER_STATS_ENUM.PendingPayment] = {
    //订单详情icon
    width: Taro.pxTransform(23),
    height: Taro.pxTransform(21),
    name: 'svg_order-pending-pay',
  };
  enumStatusColor[PURCHASE_ORDER_STATS_ENUM.PendingShipment] = {
    width: Taro.pxTransform(21),
    height: Taro.pxTransform(21),
    name: 'svg_order-wait-send',
  };

  enumStatusColor[PURCHASE_ORDER_STATS_ENUM.PendingReceipt] = {
    width: Taro.pxTransform(26),
    height: Taro.pxTransform(18),
    name: 'svg_order-wait-received',
  };

  enumStatusColor[PURCHASE_ORDER_STATS_ENUM.Completed] = {
    width: Taro.pxTransform(20),
    height: Taro.pxTransform(21),
    name: 'svg_order-completed',
  };

  enumStatusColor[PURCHASE_ORDER_STATS_ENUM.Cancelled] = {
    width: Taro.pxTransform(20),
    height: Taro.pxTransform(21),
    name: 'svg_order-cancel',
  };

  const { getDiff } = useOrderRelationInfoHook();

  // 订单状态icon
  const getStatusIcon = (status: number) => {
    return enumStatusColor[status?.toString()];
  };

  const showPendingPaymentTime = useMemo(() => {
    if (!detailInfo) return false;
    const { orderState } = detailInfo;
    return orderState === PURCHASE_ORDER_STATS_ENUM.PendingPayment;
  }, [detailInfo]);

  const showSignTime = useMemo(() => {
    if (!detailInfo) return false;
    const { orderState, isSign, signedTime } = detailInfo;
    // 超过48小时自动签收
    const isAutoSigned =
      Math.floor((new Date().getTime() - new Date(signedTime).getTime()) / 1000) <= 48 * 3600;
    return orderState === PURCHASE_ORDER_STATS_ENUM.PendingReceipt && isSign && isAutoSigned;
  }, [detailInfo]);

  const showCountDownTime = useMemo(() => {
    if (!detailInfo) return false;
    return showPendingPaymentTime || showSignTime;
  }, [detailInfo, showPendingPaymentTime, showSignTime]);

  const diffSecoends = useMemo(() => {
    const { closedTime, signedTime } = detailInfo;
    if (showPendingPaymentTime) {
      return getDiff(detailInfo.closedTime);
    }

    if (showSignTime) {
      return Math.floor((new Date(signedTime).getTime() - new Date().getTime()) / 1000 + 48 * 3600);
    }

    return 0;
  }, [detailInfo, showPendingPaymentTime, showSignTime]);

  return (
    <View className="box-border relative flex flex-row items-center justify-center w-full h-56">
      <SvgImage
        name={getStatusIcon(detailInfo.orderState)?.name}
        className="w-21 h-19"
        style={{
          width: getStatusIcon(detailInfo.orderState)?.width,
          height: getStatusIcon(detailInfo.orderState)?.height,
        }}
      />
      <Text className="mx-8 font-semibold text-white text-20">{detailInfo.orderStateName}</Text>
      {showCountDownTime && (
        <View className="flex flex-row items-end h-26">
          <CountDown
            diff={diffSecoends}
            className="text-white text-12"
            afterContent={showSignTime ? '自动确认收货' : ''}
            format={showSignTime ? 'hh:mm:ss' : ''}
            type="white"
          />
        </View>
      )}
    </View>
  );
};

export default React.memo(DetailStatus);
