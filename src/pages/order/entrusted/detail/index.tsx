/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/detail/index.tsx
 * @Description: 受托订单详情
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import SFLayout from '@/layouts';
import SFPayPanel from '@/components/SFPayPanel';
import { useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';

import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import request from '@/utils/request';
import { emit, useEventBus } from '@/libs/eventBus';
import KeyValueItem from '@/components/SFOrderKeyValueItem/index';
import { useUserStore } from '@/store';
import ConcatSaler from '../../detail/componnets/ConcatSaler';
import WuyuBase from './components/WuyuBase';
import './index.scss';
import CancelReasonPopup from '../../componnets/CancelReasonPopup';
import ChangePricePopup from '../../componnets/ChangePricePopup';
import DetailGoodsItem from './components/DetailGoodsItem';
import {
  ENTRUSTED_ORDER_STATS_ENUM,
  type IEntrustedOrderListItem,
  type IEntrustedGoodsItem,
  type IWuBaseInfo,
} from '../types/index';
import { PAGE_TYPE_ENUM, PAY_TYPE_ENUM, POPUP_TYPE_ENUM, PRICE_POPUP_TYPE_ENUM } from '../../types';
import GoodsListPopup from '../created/components/GoodsListPopup';

// 底部按钮
const bottomBtnPxHeight = 96;

export default function EntrustedOrderDetail() {
  const [detailInfo, setDetailInfo] = useState<IEntrustedOrderListItem | null>(null);
  const [showPricePoup, setshowPricePoup] = useState<boolean>(false);
  const [showPayPoup, setShowPayPopup] = useState<boolean>(false);
  const [showCancelPopup, setShowCancelPopup] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [goodsShow, setGoodsShow] = useState(false);
  const selectGoodsItem = useRef<IEntrustedGoodsItem | null>(null);

  const { containerHeight } = useScrollViewHook();
  const { params, path }: any = Taro.useRouter();
  const userStore = useUserStore();

  const handleOpenPricePopup = () => {
    setshowPricePoup(true);
  };

  const handleClosePricePopup = () => {
    setshowPricePoup(false);
  };

  // 添加商品
  const handleConfirmGoods = async () => {
    const { res, err } = await request.post<any>('trade-service/commissionOrder/addGood', {
      commissionOrderNo: params.commissionOrderNo,
      commissionOrderItemUpdateDtoList: [
        {
          id: 1,
          skuId: 2,
          quantity: 1,
          goodAmount: 399.0,
        },
      ],
    });
    if (!err) {
      handleRefreshPage({ commissionOrderNo: params.commissionOrderNo });
    }
  };

  // 移除商品
  const handleRemove = async (data: { goodsItem: IEntrustedGoodsItem }) => {
    const { goodsItem: removeGoodsItem } = data;
    const { res, err } = await request.post<any>('trade-service/commissionOrder/removeGood', {
      commissionOrderNo: params.commissionOrderNo,
      itemIdList: [removeGoodsItem.id],
    });
    if (!err) {
      Taro.showToast({
        //提示
        title: '移除成功',
        icon: 'none',
      });
      handleRefreshPage({ commissionOrderNo: params.commissionOrderNo });
    }
  };

  // 取消订单
  const handCancelOrder = async (data: { commissionOrderNo: string }) => {
    handleRefreshPage({ commissionOrderNo: params.commissionOrderNo });
  };

  const getOrderDetailInfo = async () => {
    const parmas: { commissionOrderNo: string } = {
      commissionOrderNo: params.commissionOrderNo,
    };
    const { res, err }: any = await request.get<IEntrustedGoodsItem>(
      'trade-service/commissionOrder/info',
      parmas,
    );
    if (res) {
      getTitle(res.orderState);
      setDetailInfo(res);
    }
  };

  // 未结算
  const isUnSettled = useMemo(() => {
    return detailInfo?.orderState === ENTRUSTED_ORDER_STATS_ENUM.Unsettled;
  }, [detailInfo?.orderState]);

  // 已结算
  const isSettled = useMemo(() => {
    return detailInfo?.orderState === ENTRUSTED_ORDER_STATS_ENUM.Settled;
  }, [detailInfo?.orderState]);

  // 已取消
  const isCanceled = useMemo(() => {
    return detailInfo?.orderState === ENTRUSTED_ORDER_STATS_ENUM.Cancelled;
  }, [detailInfo?.orderState]);

  // 是否物鱼店铺
  const isWyStore = useMemo(() => {
    if (!detailInfo) return true;
    return detailInfo.isWyStore === 1;
  }, [detailInfo]);

  const scrollViewMaxHeight = useMemo(() => {
    const bottomHeight = 0;
    let newBottomBtnPxHeight = isUnSettled ? bottomBtnPxHeight : 0;
    return containerHeight - newBottomBtnPxHeight - bottomHeight;
  }, [isUnSettled]);

  const showGoodsItem = () => {
    const orderState = detailInfo?.orderState;
    // return [
    //   PURCHASE_ORDER_STATS_ENUM.PendingPayment,
    //   PURCHASE_ORDER_STATS_ENUM.PendingShipment,
    //   PURCHASE_ORDER_STATS_ENUM.Cancelled,
    //   // @ts-ignore
    // ].includes(orderState);
    return true;
  };

  // 商品列表
  const renderGoodsList = () => {
    const openPricePopup = (goodsItem: IEntrustedGoodsItem) => {
      if (!goodsItem) return;
      selectGoodsItem.current = goodsItem;
      handleOpenPricePopup();
    };

    return (
      showGoodsItem() && (
        <View className="w-full mt-16">
          {detailInfo?.commissionOrderItemDtoList.length &&
            detailInfo.commissionOrderItemDtoList.map(item => {
              return (
                <View key={item.id}>
                  <View className="w-full border-b-1px">
                    {item && (
                      <DetailGoodsItem
                        showRemoveBtn={
                          !Boolean(isWyStore) && detailInfo?.commissionOrderItemDtoList.length > 1
                        }
                        goodsItem={item}
                        showButton={isUnSettled}
                        openPricePopup={() => openPricePopup(item)}
                        onRemove={data => handleRemove(data)}
                      />
                    )}
                  </View>
                </View>
              );
            })}
        </View>
      )
    );
  };

  const renderGoodsInfo = () => {
    return (
      <View className="box-border w-full px-8 py-12 bg-white rounded-4">
        <View className="flex flex-row items-center justify-between w-full">
          <View
            className="flex flex-row items-center"
            onClick={() =>
              navigateTo({ url: `/pages/goods/shop/index?id=${detailInfo?.consignmentStoreId}` })
            }
          >
            {detailInfo?.consignmentLogo && (
              <Image src={detailInfo.consignmentLogo} className="w-24 h-24 rounded-full" />
            )}
            <Text className="ml-8 mr-8 font-medium text-000 text-14">
              {detailInfo?.consignmentStoreName}
            </Text>
            <SvgImage name="svg_right-arrow" className="h-12 w-7" />
          </View>
          {/* 非物鱼店铺未结算 */}
          {!isWyStore && isUnSettled && (
            <View
              className="box-border flex flex-row items-center justify-center h-32 px-6 border border-solid border-2C2A2D rounded-4"
              onClick={() => setGoodsShow(true)}
            >
              <Text className="font-medium text-2C2A2D text-12">添加商品</Text>
            </View>
          )}
        </View>

        {showGoodsItem() && renderGoodsList()}
      </View>
    );
  };

  // 价格明细
  const renderPriceItem = () => {
    return (
      <View className="box-border w-full px-8 py-12 mt-12 bg-white">
        <View className="w-full">
          <Text className="font-medium text-2C2A2D text-14">价格明细</Text>
        </View>
        {detailInfo && (
          <View className="box-border w-full mt-8 bg-white">
            <KeyValueItem
              title="寄售总价"
              subTitle={`共 ${detailInfo?.commissionOrderItemDtoList.length} 件`}
              value={detailInfo?.goodsAmount}
              showSymbol
            />
            <KeyValueItem title="服务费" value={detailInfo?.wybAmount} showSymbol />
            <KeyValueItem
              title="合计"
              value={detailInfo?.commissionAmount}
              showSymbol
              className="mb-0"
            />
          </View>
        )}
      </View>
    );
  };

  const renderOtherInfo = () => {
    return (
      detailInfo && (
        <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
          <KeyValueItem
            title="订单编号"
            isValueType="string"
            value={detailInfo.commissionOrderNo}
            showCopy
            orderNo={detailInfo.commissionOrderNo}
          />
          <KeyValueItem
            title="订单来源"
            isValueType="string"
            value={detailInfo.isWyStore ? '物鱼店铺' : '非物鱼店铺'}
          />
          {detailInfo.isWyStore === 1 && (
            <KeyValueItem
              title="物鱼订单编号"
              isValueType="string"
              value={detailInfo.orderNo}
              showCopy
              orderNo={detailInfo.orderNo}
            />
          )}
          {isSettled && (
            <KeyValueItem title="支付方式" isValueType="string" value={detailInfo.payTypeName} />
          )}
          <KeyValueItem
            title="创建时间"
            isValueType="string"
            value={detailInfo.gmtCreate}
            showRightArrow={false}
            className={isUnSettled ? 'mb-0' : 'mb-12'}
          />
          {isSettled && (
            <KeyValueItem
              title="结算时间"
              isValueType="string"
              value={detailInfo.settledTime}
              showRightArrow={false}
              className="mb-0"
            />
          )}
          {isCanceled && (
            <KeyValueItem
              title="取消原因"
              isValueType="string"
              value={detailInfo.cancelReasonDesc}
              showRightArrow={false}
              className="mb-0"
            />
          )}
        </View>
      )
    );
  };

  const onPay = () => {
    setShowPayPopup(true);
  };

  const onCancel = () => {
    setShowCancelPopup(true);
  };

  const handleClosePayPopup = () => {
    setShowPayPopup(false);
  };

  const handleCloseCancelPopup = () => {
    setShowCancelPopup(false);
  };

  // 底部按钮
  const renderBottom = () => {
    return (
      <View
        className={classNames(
          'box-border flex flex-row items-center justify-end w-full px-8',
          'h-72',
          isUnSettled ? 'bg-white' : 'bg-EFEFEF',
        )}
      >
        <View className="flex flex-row items-center justify-end">
          {!isWyStore && (
            <View
              className="box-border flex flex-row items-center justify-center px-16 mr-12 border border-solid py-7 rounded-4 border-BDC5CD"
              onClick={onCancel}
            >
              <Text className="font-medium text-2C2A2D text-14">取消</Text>
            </View>
          )}
          <View
            className="box-border flex flex-row items-center justify-center px-16 py-8 bg-black rounded-4"
            onClick={onPay}
          >
            <Text className="font-medium text-white text-14">去付款</Text>
          </View>
        </View>
      </View>
    );
  };

  const handleRefreshPage = async (info: any) => {
    await getOrderDetailInfo();
    emit('refresh-entrusted-order-list', { commissionOrderNo: info.commissionOrderNo });
  };

  Taro.useDidShow(() => {
    getOrderDetailInfo();
  });

  const getTitle = (orderState: ENTRUSTED_ORDER_STATS_ENUM) => {
    if (orderState === ENTRUSTED_ORDER_STATS_ENUM.Unsettled) {
      setTitle('未结算');
    } else if (orderState === ENTRUSTED_ORDER_STATS_ENUM.Settled) {
      setTitle('已结算');
    } else if (orderState === ENTRUSTED_ORDER_STATS_ENUM.Cancelled) {
      setTitle('已取消');
    } else {
      setTitle('订单详情');
    }
  };

  const changeWuyuService = async (data: IWuBaseInfo) => {
    const { feeVal, checkBoxLabel, wuyuBaseInfo } = data;
    const { res, err } = await request.post<any>(
      'trade-service/commissionOrder/wyBaseServiceTypeUpdate',
      {
        commissionOrderNo: params.commissionOrderNo,
        wyBaseId: wuyuBaseInfo.id,
        wybServiceList: checkBoxLabel,
        wybAmount: feeVal,
      },
    );
    if (!err) {
      handleRefreshPage({ commissionOrderNo: params.commissionOrderNo });
    }
  };

  useEventBus('receive-base-service', (data: { info: IWuBaseInfo }) => {
    changeWuyuService(data.info);
  });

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
                <WuyuBase
                  info={{
                    checkBoxVal: detailInfo.wybServiceList || [],
                    checkBoxLabel: detailInfo.wybServiceList || [],
                    wuyuBaseInfo: { warehouseName: detailInfo.wyBaseName, id: detailInfo.wyBaseId },
                    feeVal: detailInfo.wybAmount,
                  }}
                  showEditIcon={isUnSettled}
                />
                {renderPriceItem()}
                {detailInfo.orderState === ENTRUSTED_ORDER_STATS_ENUM.Settled && (
                  <ConcatSaler
                    receiveId={detailInfo.consignmentUserId}
                    orderId={detailInfo.commissionOrderNo}
                    orderPageType={PAGE_TYPE_ENUM.ENTRUST_ORDER}
                  />
                )}
                {renderOtherInfo()}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
      {isUnSettled && renderBottom()}

      {/* 非物鱼店铺未结算 */}
      {detailInfo &&
        !isWyStore &&
        detailInfo.orderState === ENTRUSTED_ORDER_STATS_ENUM.Unsettled && (
          <CancelReasonPopup
            popupType={POPUP_TYPE_ENUM.Entrusted}
            show={showCancelPopup}
            orderItem={detailInfo as any}
            onClose={handleCloseCancelPopup}
            refreshOrder={data => handCancelOrder(data)}
          />
        )}
      {detailInfo && detailInfo.orderState === ENTRUSTED_ORDER_STATS_ENUM.Unsettled && (
        <SFPayPanel
          amountPrice={detailInfo.commissionAmount}
          orderSn={detailInfo.commissionOrderNo}
          orderId={detailInfo.id}
          tenantId={PAY_TYPE_ENUM.ENTRUST_ORDER}
          isOpened={showPayPoup}
          onClose={() => {
            handleClosePayPopup();
          }}
        />
      )}
      {/* 未结算 */}
      {detailInfo && detailInfo.orderState === ENTRUSTED_ORDER_STATS_ENUM.Unsettled && (
        <ChangePricePopup
          priceType={PRICE_POPUP_TYPE_ENUM.Entrusted}
          commissionOrderNo={params.commissionOrderNo}
          goodsItem={selectGoodsItem.current as IEntrustedGoodsItem}
          show={showPricePoup}
          onClose={handleClosePricePopup}
          refreshOrder={() => handleRefreshPage(detailInfo)}
        />
      )}
      {/* 非物鱼店铺 */}
      {detailInfo && !isWyStore && (
        <GoodsListPopup
          sellerId={userStore.sellerId}
          merchantId={detailInfo.consignmentStoreId}
          show={goodsShow}
          onConfirm={handleConfirmGoods}
          onCancel={() => {
            setGoodsShow(false);
          }}
        />
      )}
    </SFLayout>
  );
}
