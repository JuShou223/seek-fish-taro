/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/SwitchDeliverMethod.tsx
 * @Description: 订单地址
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import SFTabAction from '@/components/SFTabAction';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import { hoverOpacity } from '@/style/tools';
import { IAddress } from '@/pages/order/address/hook';
import { useOrderStore } from '@/store';
import { useOrderRelationInfoHook } from '../hooks/useOrderRelationInfoHook';
import { PURCHASE_ORDER_STATS_ENUM, DELIVER_METHOD_ENUM, IOrderListItem } from '../types';

interface ISwitchDeliverMethodProps {
  address: IAddress;
  orderStatus?: PURCHASE_ORDER_STATS_ENUM;
  deliveryType?: DELIVER_METHOD_ENUM;
  isWyb?: number;
  detailInfo?: any;
  openAddressPopup?: () => void;
  onConfirm: (val: DELIVER_METHOD_ENUM) => void;
}

const SwitchDeliverMethod: React.FC<ISwitchDeliverMethodProps> = ({
  address,
  orderStatus,
  deliveryType,
  isWyb = 0,
  detailInfo,
  openAddressPopup,
  onConfirm,
}) => {
  const [active, setActive] = useState(0);
  const tabList = ['商品邮寄', '商品自提'];

  const { isPurchaseOrderPage } = useOrderRelationInfoHook();

  const confirmDeliverMethod = (value: number) => {
    if (value === 0 && isPurchaseOrderPage) {
      openAddressPopup?.();
      return;
    }
    setActive(value);
    onConfirm(value === 0 ? DELIVER_METHOD_ENUM.EXPRESS : DELIVER_METHOD_ENUM.SELFPICKUP);
  };
  const handleChangeDeliverMethod = (value: number) => {
    console.log('active', active, value === active);
    if (value === active) return;
    if (detailInfo?.tradeOrderRefundDto) return;
    if (detailInfo?.id) {
      Taro.showModal({
        title: '更新商品发货方式',
        content:
          active === 0
            ? '自提商品请自行联系卖家提取商品。确定选择自提商品？'
            : '确定选择快递邮寄商品？', // 内容
        confirmText: '确定',
        confirmColor: '#007AFF',
        cancelText: '取消',
        async success(result) {
          if (result.confirm) {
            confirmDeliverMethod(value);
          }
        },
      });
    } else {
      setActive(value);
      onConfirm(value === 0 ? DELIVER_METHOD_ENUM.EXPRESS : DELIVER_METHOD_ENUM.SELFPICKUP);
    }
  };

  const gotoAddressList = () => {
    // 仅确认订单
    if (!orderStatus || orderStatus === PURCHASE_ORDER_STATS_ENUM.PendingReceipt) {
      navigateTo({ url: '/pages/order/address/list/index?select=1&type=1' });
    }
  };

  // 快递邮寄
  const renderExpressDeliverInfo = () => {
    return address ? (
      <View
        key="select-address"
        className="box-border flex flex-col w-full px-12 py-12 pb-24 bg-white"
        onClick={() => gotoAddressList()}
        {...hoverOpacity}
      >
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_order_location" className="w-12 h-12" />
          <View className="ml-6 font-medium text-14 text-2C2A2D">{address.name}</View>
          <View className="ml-6 ml-12 font-medium text-14 text-2C2A2D">{address.phoneNumber}</View>
        </View>
        <View className="flex flex-row items-center justify-between">
          {address.userAddress && (
            <Text numberOfLines={1} className="mr-12 text-14 text-2C2A2D ellipsis-single-line">
              {address.userAddress?.replace(/\n/g, '')}
            </Text>
          )}
          {!orderStatus && <SvgImage name="svg_right-arrow" className="h-12 w-7 shrink-0" />}
        </View>
      </View>
    ) : (
      <View
        key="select-address"
        {...hoverOpacity}
        className="box-border flex flex-row items-center justify-between w-full px-12 py-12 bg-white"
        onClick={() => navigateTo({ url: '/pages/order/address/list/index?select=1&type=1' })}
      >
        <Text className="text-14 text-BDBDBD">请选择</Text>
        <SvgImage name="svg_right-arrow" className="h-12 w-7" />
      </View>
    );
  };

  // 物鱼宝商品已完成和待收货
  const wybCompleted = useMemo(() => {
    if (!orderStatus) return false;

    return (
      isWyb === 1 &&
      isPurchaseOrderPage &&
      [
        PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
        PURCHASE_ORDER_STATS_ENUM.Completed,
        PURCHASE_ORDER_STATS_ENUM.Cancelled,
      ].includes(orderStatus)
    );
  }, [isWyb, orderStatus]);

  const content = useMemo(() => {
    if (isPurchaseOrderPage) {
      if (!isWyb) {
        return '自提交易无需填写地址，付款后联系卖家自提商品';
      }
      return wybCompleted
        ? '查看鉴定进度，请在商品完成鉴定后前往以下地址自提商品'
        : '自提交易无需填写地址，请在商品完成鉴定后前往物鱼基地自提商品';
    }
    return '买家选择商品自提';
  }, [isWyb, isPurchaseOrderPage]);

  // 非物鱼宝商品，采购订单各状态自提
  const renderSelfPickupInfo = () => {
    return (
      <View className="box-border flex flex-row items-center justify-center w-full px-12 bg-white h-72">
        <SvgImage name="svg_self_pickup" className="w-24 h-24" />
        <View className="ml-8">
          <Text className="text-2C2A2D text-12">{content}</Text>
        </View>
      </View>
    );
  };

  // 仅待付款/待发货状态可切换收货方式
  const limitChangeDeliverMethod = useMemo(() => {
    if (!orderStatus) return false;
    return (
      [
        PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
        PURCHASE_ORDER_STATS_ENUM.Completed,
        PURCHASE_ORDER_STATS_ENUM.Cancelled,
      ].includes(orderStatus) || !isPurchaseOrderPage
    );
  }, [orderStatus]);

  // 物鱼宝商品已完成
  const renderWybCompleted = () => {
    return (
      <View className="box-border flex flex-row w-full px-8 py-12 bg-white h-80 rounded-2">
        <SvgImage name="svg_self_pickup" className="w-32 h-32" />
        <View className="w-full ml-8">
          <View className="w-full whitespace-nowrap">
            <Text className="text-2C2A2D text-12">{content}</Text>
          </View>
          <View className="flex flex-row items-center">
            <View className="mr-4">
              <Text className="text-2C2A2D text-12">{detailInfo?.wybShippingName}</Text>
            </View>
            <View>
              <Text className="text-2C2A2D text-12">{detailInfo?.wybShippingPhone}</Text>
            </View>
          </View>
          <View>
            <Text className="text-2C2A2D text-12">{`${detailInfo?.wybShippingProvince}${detailInfo?.wybShippingCity}${detailInfo?.wybShippingAddress}`}</Text>
          </View>
        </View>
      </View>
    );
  };

  useEffect(() => {
    if (deliveryType) {
      setActive(deliveryType === DELIVER_METHOD_ENUM.SELFPICKUP ? 1 : 0);
    }
  }, [deliveryType]);

  return (
    <View className="box-border">
      {limitChangeDeliverMethod ? (
        active === 0 ? null : wybCompleted ? (
          renderWybCompleted()
        ) : (
          renderSelfPickupInfo()
        )
      ) : (
        <View>
          <SFTabAction
            tabs={tabList}
            active={active}
            onChange={index => {
              handleChangeDeliverMethod(index);
            }}
          />
          <View style={{ marginTop: '-2px' }}>
            {active === 0 ? renderExpressDeliverInfo() : renderSelfPickupInfo()}
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(SwitchDeliverMethod);
