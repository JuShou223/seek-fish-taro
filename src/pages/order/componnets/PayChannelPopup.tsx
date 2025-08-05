/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/PayChannelPopup.tsx
 * @Description: 支付弹窗
 */
import React, { useEffect, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import FloatLayout from '@/components/base/FloatLayout';
import { bottomSafeArea } from '@/utils/screen';
import Taro from '@tarojs/taro';
import SvgImage from '@/components/base/SvgImage';
import { isWeapp } from '@/utils/platform';

interface IReasonItem {}

const mockData = [
  {
    label: '物鱼钱包',
    value: 0,
    selected: true,
    icon: 'svg_seek-fish-wallet',
  },
  {
    label: '支付宝',
    value: 1,
    selected: false,
    icon: 'svg_alipay',
  },
  {
    label: '微信支付',
    value: 2,
    selected: false,
    icon: 'svg_wechat',
  },
  {
    label: '银行大额转账',
    value: 3,
    selected: false,
    icon: 'svg_bank-card',
  },
];

const PayChannelPopup: React.FC<any> = ({ show = false, onClose }) => {
  const [reasonList, setReasonList]: any = useState([]);

  const selectReason = (item: any, index: number) => {
    let newReasonList = reasonList.map((reasonItem, reasonIndex) => {
      if (reasonIndex === index) {
        reasonItem.selected = !reasonItem.selected;
      } else {
        reasonItem.selected = false;
      }
      return reasonItem;
    });
    setReasonList(newReasonList);
  };

  const onConfirmPay = () => {
    console.log('确认支付');
  };

  const handleClosePopup = () => {
    Taro.showModal({
      title: '放弃支付',
      content: '你确定放弃本次付款', // 内容
      confirmText: '继续',
      confirmColor: '#007AFF',
      cancelText: '放弃',
      success(result) {
        if (result.confirm) {
        } else {
          onClose();
        }
      },
    });
  };

  useEffect(() => {
    setReasonList(mockData);
  }, []);

  return (
    <FloatLayout isOpened={show} height="390" onClose={handleClosePopup}>
      <View className="w-full" style={{ paddingBottom: bottomSafeArea() }}>
        <View className="box-border w-full px-12 pt-12">
          <View className="flex flex-row items-center justify-center w-full mb-12">
            <Text className="w-full font-semibold text-center text-2C2A2D text-20">支付订单</Text>
          </View>

          {reasonList.length &&
            reasonList.map((item: any, index) => {
              return (
                <View key={item.value} className=" border-b-1px">
                  <View className="flex flex-row items-center justify-between h-48">
                    <View className="flex flex-row items-center">
                      <SvgImage name={item.icon} className="w-23 h-23" />
                      <Text className="ml-8 font-medium text-2C2A2D text-14">{item.label}</Text>
                    </View>
                    <View onClick={() => selectReason(item, index)}>
                      <View className="w-16 h-16 rounded-full">
                        {item.selected && (
                          <View className="w-16 h-16 rounded-full">
                            <SvgImage name="svg_selected-round" className="w-16 h-16" />
                          </View>
                        )}
                        {!item.selected && (
                          <View className="box-border w-16 h-16 border border-solid rounded-full border-D7D7D7" />
                        )}
                      </View>
                    </View>
                  </View>
                  {item.value === 0 && (
                    <View className="flex flex-row items-center">
                      <Text className="mr-8 text-2C2A2D text-12">当前余额</Text>
                      <Text className="font-semibold text-black text-16">¥9999</Text>
                    </View>
                  )}
                </View>
              );
            })}
          <View
            className="flex flex-row items-center justify-center w-full mt-12 h-60"
            onClick={() => onConfirmPay()}
          >
            <Text className="flex flex-row items-center justify-center w-full font-medium text-center text-white text-20 h-36 bg-2C2A2D rounded-4">
              确定
            </Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(PayChannelPopup);
