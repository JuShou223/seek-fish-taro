/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/consign/detail/index.tsx
 * @Description: 受托订单详情
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import SFLayout from '@/layouts';
import { useMemo, useState } from 'react';
import {
  type IConsignListItem,
  type IEntrustedGoodsItem,
} from '@/pages/order/entrusted/types/index';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import request from '@/utils/request';
import KeyValueItem from '@/components/SFOrderKeyValueItem/index';
import './index.scss';
import DetailGoodsItem from '../../entrusted/detail/components/DetailGoodsItem';
import ConcatSaler from '../../detail/componnets/ConcatSaler';
import { PAGE_TYPE_ENUM } from '../../types';

export default function EntrustedOrderDetail() {
  const [detailInfo, setDetailInfo] = useState<IConsignListItem | null>(null);
  const [title, setTitle] = useState<string>('');

  const { containerHeight } = useScrollViewHook();
  const { params }: any = Taro.useRouter();

  const getOrderDetailInfo = async () => {
    const parmas: { id: string } = {
      id: params.id,
    };
    const { res, err }: any = await request.get<IEntrustedGoodsItem>(
      'trade-service/v/consignmentSettle/get',
      parmas,
    );
    if (res) {
      getTitle();
      setDetailInfo(res);
    }
  };

  const scrollViewMaxHeight = useMemo(() => {
    const bottomHeight = 0;
    let newBottomBtnPxHeight = 0;
    return containerHeight - newBottomBtnPxHeight - bottomHeight;
  }, []);

  // 商品列表
  const renderGoodsList = () => {
    return (
      <View className="w-full mt-16">
        {detailInfo?.commissionOrderItemDtoList?.length &&
          detailInfo.commissionOrderItemDtoList.map(item => {
            return (
              <View key={item.id}>
                <View className="w-full border-b-1px">
                  {item && (
                    <DetailGoodsItem showRemoveBtn={false} goodsItem={item} showButton={false} />
                  )}
                </View>
              </View>
            );
          })}
      </View>
    );
  };

  const renderGoodsInfo = () => {
    return (
      <View className="box-border w-full px-8 py-12 bg-white rounded-4">
        <View className="flex flex-row items-center justify-between w-full">
          <View className="flex flex-row items-center">
            {detailInfo?.commissionStoreLogo && (
              <Image src={detailInfo.commissionStoreLogo} className="w-24 h-24 rounded-full" />
            )}
            <Text className="ml-8 font-medium text-000 text-14">
              {detailInfo?.commissionStoreName}
            </Text>
          </View>
        </View>

        {renderGoodsList()}
      </View>
    );
  };

  // 价格明细
  const renderPriceItem = () => {
    return (
      <View className="box-border w-full px-8 pt-12 mt-12 bg-white rounded-4">
        <View className="w-full">
          <Text className="font-medium text-2C2A2D text-14">价格明细</Text>
        </View>
        {detailInfo && (
          <View className="box-border w-full mt-8 bg-white">
            <KeyValueItem
              title="寄售总价"
              subTitle={`共 ${detailInfo?.commissionOrderItemDtoList?.length || 0} 件`}
              value={detailInfo?.consignmentTotalAmount}
              showSymbol
            />
            <KeyValueItem
              title="交易手续费"
              value={detailInfo?.payFeeAmount}
              showSymbol
              showMinus
            />
            <KeyValueItem title="合计" value={detailInfo?.settleAmount} showSymbol />
          </View>
        )}
      </View>
    );
  };

  const renderOtherInfo = () => {
    return (
      detailInfo && (
        <View className="box-border w-full px-8 pt-12 mt-12 bg-white rounded-4">
          <KeyValueItem
            title="订单编号"
            isValueType="string"
            value={detailInfo.commissionOrderNo}
            showCopy
            orderNo={detailInfo.commissionOrderNo}
          />
          <KeyValueItem
            title="结算时间"
            isValueType="string"
            value={detailInfo.settledTime}
            showRightArrow={false}
            className="mb-0"
          />
        </View>
      )
    );
  };

  Taro.useDidShow(() => {
    getOrderDetailInfo();
  });

  const getTitle = () => {
    setTitle('已结算');
  };

  return (
    <SFLayout showNavigation navigationOptions={{ title, showLeftIcon: true, leftIcon: 'back' }}>
      <ScrollView
        className="w-full bg-EFEFEF"
        scrollY
        enableFlex
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
        style={{ height: scrollViewMaxHeight }}
      >
        {detailInfo && (
          <View className="box-border h-full pt-8">
            <View className="box-border relative w-full">
              <View className="box-border relative px-8 z-1">
                {renderGoodsInfo()}
                {renderPriceItem()}
                <ConcatSaler
                  receiveId={detailInfo.commissionUserId}
                  orderId={params.id}
                  orderPageType={PAGE_TYPE_ENUM.CONSIGN_ORDER}
                />
                {renderOtherInfo()}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SFLayout>
  );
}
