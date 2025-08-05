import SFLayout from '@/layouts';
import { View, Text, Image } from '@tarojs/components';
import SvgIcon from '@/components/base/SvgIcon';
import { useCallback, useEffect, useState } from 'react';
import SFButton from '@/components/SFButton';
import Taro, { useRouter } from '@tarojs/taro';
import { navigateTo } from '@/utils/router';
import { hoverOpacity } from '@/style/tools';
import SvgImage from '@/components/base/SvgImage';
import { PAGE_TYPE_ENUM } from '@/pages/order/types';

// 支付宝
//orderStatus: 0：预订单; 1：支付中; 2：支付成功; 3：支付失败; 4：商户关单

export default function PayResult() {
  // result: 1 支付成功; 0 支付失败
  const {
    result: _result,
    orderId,
    subBankName: _subBankName,
    subAccName: _subAccName,
    inAcctFlag,
    subBaseAcctNo,
    transAmt,
    orderSn,
    orderPageType = PAGE_TYPE_ENUM.PURCHASE_ORDER,
  } = useRouter().params;
  const subBankName = decodeURIComponent(_subBankName || '');
  const subAccName = decodeURIComponent(_subAccName || '');
  const result = _result === '1' ? '1' : '0';

  const handleOrderClick = useCallback(() => {
    if (Number(orderPageType) === PAGE_TYPE_ENUM.PURCHASE_ORDER) {
      // 采购订单
      navigateTo({
        url: `/pages/order/detail/index?id=${orderId}&orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}`,
      });
    } else if (Number(orderPageType) === PAGE_TYPE_ENUM.ENTRUST_ORDER) {
      // 受托订单详情
      navigateTo({
        url: `/pages/order/entrusted/detail/index?commissionOrderNo=${orderSn}&orderPageType=${PAGE_TYPE_ENUM.ENTRUST_ORDER}`,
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
    }
  };

  const handleCopy = (text?: string) => {
    Taro.setClipboardData({
      data: text || '',
    });
  };

  const renderRow = (label: string, value?: string, suffix?: string, showCopy: boolean = true) => {
    return (
      <View className="flex flex-row items-center h-24">
        <Text space="ensp" className="text-12 text-2C2A2D">
          <Text className="font-medium">{label}</Text>
          {'  '}
          {value}
          {suffix}
        </Text>
        {showCopy && (
          <View className="ml-8" {...hoverOpacity} onClick={() => handleCopy(value)}>
            <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#BDBDBD" />
          </View>
        )}
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '支付结果',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
    >
      <View className="box-border flex flex-col items-center w-screen px-16 pt-27">
        <SvgImage
          name={result === '1' ? 'svg_order_pay_pay-success' : 'svg_order_pay_pay-failed'}
          className="w-56 h-56"
        />
        <View className="text-black text-16 text-semibold mt-13">
          {result === '1' ? '银行信息提交成功' : '银行信息提交失败'}
        </View>
        {result === '1' && (
          <View className="text-14 text-6A6A6A mt-27">
            请按照系统给出的收款账户进行转账。支持线下银行柜台转账和线上APP转账多种模式。
          </View>
        )}
        {result === '1' && (
          <View className="box-border px-4 py-12 mt-12 w-343 bg-F3F5F7 flex flex-col">
            <View className="text-14 text-2C2A2D font-semibold mb-8">转账银行信息</View>
            {renderRow('银行名称', subBankName)}
            {renderRow('账户名称', subAccName)}
            {renderRow('银行卡号', subBaseAcctNo)}
            {renderRow('转账金额', transAmt, '', false)}
            {renderRow('入账标识', inAcctFlag, '（请填写在转账备注中）')}
          </View>
        )}
        {result === '1' && (
          <Text className="mt-8 text-12 text-6A6A6A leading-24">
            注意：请在订单倒计时结束前完成银行打款，否则系统会自动取消订单。
            {'\n'}如有疑问，可致电{' '}
            <Text
              className="text-007AFF"
              onClick={() => {
                Taro.makePhoneCall({
                  phoneNumber: '0571-85805537',
                }).catch(e => {
                  Taro.showToast({ title: '拨打电话失败', icon: 'error' });
                });
              }}
            >
              0571-85805537
            </Text>{' '}
            咨询
          </Text>
        )}

        <View className="flex flex-row items-center justify-between w-full mt-50">
          <SFButton className="w-164" type="black" plain width="none" onClick={handleLeftButton}>
            {result === '1' ? '继续逛逛' : '重新支付'}
          </SFButton>
          <SFButton className="w-164" type="black" width="none" onClick={handleOrderClick}>
            查看订单
          </SFButton>
        </View>
      </View>
    </SFLayout>
  );
}
