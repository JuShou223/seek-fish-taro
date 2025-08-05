import SFLayout from '@/layouts';
import { Text, View, Image } from '@tarojs/components';
import React, { useCallback, useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import SvgImage from '@/components/base/SvgImage';
import classNames from 'classnames';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { findPhoneNumbersAndClassify } from '@/utils/tools';
import { ShipData } from './type';

export default function Library() {
  const [shipInfo, setShipInfo] = useState({} as ShipData);
  const { params } = Taro.useRouter();

  const getData = useCallback(() => {
    Taro.showLoading();
    const { orderId, index } = params;
    if (!orderId || !index) return;
    // 查询物流信息
    request
      .post<IGoodsDetail>('trade-service/v1/consignmentOrder/getShippingInfoByNo', {
        consignmentOrderId: parseInt(orderId),
      })
      .then(shipRes => {
        const shipData = shipRes?.res;
        if (!shipData || !shipData.length || !shipData[parseInt(index)])
          throw new Error('查询物流信息出错');
        const originShipData = shipData[parseInt(index)];
        originShipData.nodeList.forEach((item, _index) => {
          originShipData.nodeList[_index].contextList = findPhoneNumbersAndClassify(item.context);
        });
        console.log(originShipData);
        setShipInfo(originShipData);
        Taro.hideLoading();
      })
      .catch(err => {
        Taro.hideLoading();
      });
  }, []);

  const copyText = (str: string) => {
    Taro.setClipboardData({
      data: str, //要被复制的内容
    });
  };

  useEffect(() => {
    getData();
  }, []);

  const cardClass = 'mx-8 px-8 py-12 bg-FFFFFF rounded-4';

  const makePhoneCall = phoneNumber => {
    Taro.makePhoneCall({
      phoneNumber,
    }).catch((err: any) => {
      Taro.showToast({ title: '拨打电话失败', icon: 'error' });
    });
  };

  const Items = () => {
    return (shipInfo.nodeList || []).map((item, index) => {
      const { contextList, status, time } = item;
      return (
        <View
          key={index}
          className={classNames('bg-F3F5F7 pr-8', {
            'pt-12': index === 0,
            'mt-12': index === 0,
          })}
        >
          <View className="flex items-center flex-row">
            <View className="bg-6A6A6A h-6 w-6 rounded-6 ml-2"></View>
            <Text className="text-12 font-medium text-2C2A2D ml-8">{status}</Text>
          </View>
          <View className="flex flex-row">
            {shipInfo.nodeList.length - 1 !== index ? (
              <View className="min-w-4" style="border-right: 1px solid #6A6A6A"></View>
            ) : (
              <View className="min-w-5"></View>
            )}
            <View className="pb-24">
              <View className="pl-8">
                <Text>
                  {contextList.map(({ label, type }, _index) =>
                    type === 'phone' ? (
                      <Text
                        className="text-12 font-normal text-007AFF"
                        key={_index}
                        onClick={() => makePhoneCall(label)}
                      >
                        {label}
                      </Text>
                    ) : (
                      <Text className="text-12 font-normal text-6A6A6A" key={_index}>
                        {label}
                      </Text>
                    ),
                  )}
                </Text>
              </View>
              <View className="pl-8">
                <Text className="text-10 font-normal text-BDBDBD">{time}</Text>
              </View>
            </View>
          </View>
        </View>
      );
    });
  };

  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 0 });

  return (
    <SFLayout
      navigationOptions={{
        title: '包裹信息',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border"
        // style={scrollStyle}
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-EFEFEF py-12">
          <View className={cardClass}>
            <View className="flex flex-row items-center">
              <Text className="text-16 font-medium ml-7 text-2C2A2D">
                {shipInfo.shippingCompanyName}
              </Text>
              <Text className="text-16 font-medium ml-7 text-2C2A2D">{shipInfo.shippingNo}</Text>
              <View className="px-4 py-4 ml-8" onClick={() => copyText(shipInfo.shippingNo)}>
                <SvgImage name="svg_copy" className="w-10 h-13" />
              </View>
            </View>
            {Items()}
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SFLayout>
  );
}
