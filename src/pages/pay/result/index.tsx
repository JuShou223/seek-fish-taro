import SFLayout from '@/layouts';
import { View, Text } from '@tarojs/components';
import SvgIcon from '@/components/base/SvgIcon';
import { useCallback, useEffect, useState } from 'react';
import SFKeyValue from '@/components/SFKeyValue';
import SFButton from '@/components/SFButton';
import Taro, { useRouter } from '@tarojs/taro';
import { navigateTo } from '@/utils/router';
import request from '@/utils/request';
import SFPayPanel from '@/components/SFPayPanel';
import { emit } from '@/libs/eventBus';
import SvgImage from '@/components/base/SvgImage';
import { PAGE_TYPE_ENUM } from '@/pages/order/types';

// 支付宝
//orderStatus: 0：预订单; 1：支付中; 2：支付成功; 3：支付失败; 4：商户关单

export default function PayResult() {
  const [loading, setLoading] = useState(true);
  const {
    type,
    result: _result,
    orderId,
    amount: _amount,
    tenantOrderId,
    orderPageType = PAGE_TYPE_ENUM.PURCHASE_ORDER,
  } = useRouter().params;
  console.log('useRouter().params', useRouter().params);
  const [result, setResult] = useState(_result);

  const amount = Number(_amount) || 0;
  const [showPayPanel, setShowPayPanel] = useState(false);
  const handleOrderClick = useCallback(() => {
    if (Number(orderPageType) === PAGE_TYPE_ENUM.PURCHASE_ORDER) {
      // 采购订单
      navigateTo({
        url: `/pages/order/detail/index?id=${orderId}&orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}`,
      });
    } else if (Number(orderPageType) === PAGE_TYPE_ENUM.ENTRUST_ORDER) {
      // 受托订单详情
      navigateTo({
        url: `/pages/order/entrusted/detail/index?commissionOrderNo=${tenantOrderId}&orderPageType=${PAGE_TYPE_ENUM.ENTRUST_ORDER}`,
      });
    }
  }, [orderId]);

  const handleLeftButton = () => {
    if (result === '1') {
      // 支付成功, 强跳首页
      Taro.reLaunch({
        url: '/pages/purchase/index',
      });
    } else {
      // 支付失败, 重新支付
      // 展示 PayChannelPopup
      setShowPayPanel(true);
    }
  };

  const initData = async () => {
    Taro.showLoading();
    const { err, res } = await request.post<{ refundStatus: number; orderStatus: number }>(
      'trade-service/pay/queryOrderStatus',
      {
        tenantOrderId: tenantOrderId,
      },
    );
    console.log('🚀 ~ initData ~ res:', res);
    if (res) {
      const { orderStatus } = res;
      if (orderStatus === 2) {
        setResult('1');
      } else if (orderStatus === 3) {
        setResult('0');
      }
    }

    setLoading(false);
    Taro.hideLoading();
  };

  useEffect(() => {
    if (result === '1') {
      emit('refresh-order-list', {
        id: Number(orderId as string),
        btnItem: { isDelete: true } as any,
      });
    }
    if (result === '2' && loading) {
      initData();
    }
  }, [result, loading]);

  // useEffect(() => {
  //   if (result === '3') {
  //     // Android 打开支付宝 监听是否回到前台
  //     if (isAppActive()) {
  //       initData();
  //     } else {
  //       // 监听
  //       addAppActiveListener(active => {
  //         if (active) {
  //           initData();
  //         }
  //       });
  //     }
  //   }
  // });

  if (result === '2' && loading) {
    return null;
  }

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '支付结果',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
    >
      <View className="box-border flex flex-col items-center w-screen px-16 pt-43">
        <SvgImage
          name={result === '1' ? 'svg_order_pay_pay-success' : 'svg_order_pay_pay-failed'}
          className="w-56 h-56"
        />
        <View className="text-black text-16 text-semibold mt-13">
          {result === '1' ? '支付成功' : '支付失败'}
        </View>
        <SFKeyValue
          title="支付方式"
          className="w-full mt-30"
          titleStyle={{ color: '#6A6A6A', fontWeight: '600' }}
        >
          <View className="flex flex-row items-center">
            <Text className="text-black text-14 text-semibold">{type}</Text>
          </View>
        </SFKeyValue>
        <SFKeyValue
          title="支付金额"
          className="w-full"
          titleStyle={{ color: '#6A6A6A', fontWeight: '600' }}
        >
          <View className="flex flex-row items-center">
            <Text className="text-black text-14 text-semibold">¥ {amount}</Text>
          </View>
        </SFKeyValue>
        <View className="flex flex-row items-center justify-between w-full mt-33">
          <SFButton className="w-164" type="black" plain width="none" onClick={handleLeftButton}>
            {result === '1' ? '继续逛逛' : '重新支付'}
          </SFButton>
          <SFButton className="w-164" type="black" width="none" onClick={handleOrderClick}>
            查看订单
          </SFButton>
        </View>
      </View>
      <SFPayPanel
        amountPrice={amount}
        orderSn={tenantOrderId!}
        orderId={orderId!}
        isOpened={showPayPanel}
        onClose={() => {
          setShowPayPanel(false);
        }}
      />
    </SFLayout>
  );
}
