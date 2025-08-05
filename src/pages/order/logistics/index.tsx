/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/logistics/index.tsx
 * @Description: 账号安全
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import { memo, useEffect, useMemo, useState } from 'react';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import OrderAddress from '@/pages/order/componnets/OrderAddress';
import DetailGoodsItem from '@/pages/order/componnets/DetailGoodsItem';
import request from '@/utils/request';
import type { IShippingInfo } from '@/pages/order/types/index';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea } from '@/utils/screen';
import SvgImage from '@/components/base/SvgImage';
import LogisticsStep from '../componnets/LogisticsStep';
import { useOrderRelationInfoHook } from '../hooks/useOrderRelationInfoHook';

export default function LogisticPage() {
  const { logisticsInfo, onGetLogisticsInfo } = useOrderRelationInfoHook();

  const { containerHeight } = useScrollViewHook();

  const copyText = (str: string) => {
    if (!str) return;
    Taro.setClipboardData({
      data: str, //要被复制的内容
      success: () => {
        //复制成功的回调函数
      },
    });
  };

  const isPickup = useMemo(() => {
    return logisticsInfo?.shippingCompanyName === '自提';
  }, [logisticsInfo]);

  const renderMailInfo = (info: IShippingInfo) => {
    return (
      <View className="flex flex-row items-center mt-12 mb-12">
        <View className="flex flex-row items-center">
          <Text className="mr-12 font-medium text-6A6A6A text-12">{info.shippingCompanyName}</Text>
          <Text className="text-6A6A6A text-12">{info.shippingNo}</Text>
        </View>

        <View
          className="flex flex-row items-center justify-center w-12 h-12 ml-4"
          onClick={() => copyText(info.shippingNo)}
        >
          <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#6A6A6A" />
        </View>
      </View>
    );
  };

  const renderPickupInfo = () => {
    return (
      <View className="box-border flex flex-row items-center justify-center w-full px-12 bg-white h-72">
        <SvgImage name="svg_self_pickup" className="w-24 h-24" />
        <View className="ml-8">
          <Text className="text-2C2A2D text-12">商品已自提完成</Text>
        </View>
      </View>
    );
  };

  useEffect(() => {
    onGetLogisticsInfo();
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '物流', showLeftIcon: true, leftIcon: 'back' }}
    >
      {logisticsInfo && (
        <ScrollView
          className="w-full bg-EFEFEF"
          style={{ height: containerHeight }}
          scrollY
          enableFlex
        >
          <View className="box-border px-8 py-8" style={{ paddingBottom: bottomSafeArea() }}>
            <View>
              {isPickup ? renderPickupInfo() : <OrderAddress detailInfo={logisticsInfo} />}
              <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
                {logisticsInfo.tradeGoodsList?.length &&
                  logisticsInfo.tradeGoodsList.map(goodsItem => {
                    return (
                      <DetailGoodsItem
                        key={goodsItem.id}
                        goodsItem={goodsItem}
                        showButton={false}
                        disabledJump
                      />
                    );
                  })}
                {!isPickup ? (
                  renderMailInfo(logisticsInfo)
                ) : (
                  <View className="flex flex-row items-center w-full h-24 mb-20">
                    <SvgImage name="svg_qianshou" className="w-12 h-12" />
                    <Text className="mt-2 ml-8 mr-2 text-2C2A2D text-12">签收</Text>
                  </View>
                )}
                <LogisticsStep
                  list={logisticsInfo.nodeList}
                  fullExpand={false}
                  moreText="查看物流明细"
                  upText="向上收起"
                />
              </View>
            </View>
          </View>
        </ScrollView>
      )}
      {!logisticsInfo && (
        <View
          className="flex flex-col items-center justify-center w-full "
          style={{ height: containerHeight }}
        >
          <SvgImage name="svg_logistics_error" className="w-85 h-60" />
          <Text className="mt-12 font-medium text-black text-18">物流异常</Text>
        </View>
      )}
    </SFLayout>
  );
}
