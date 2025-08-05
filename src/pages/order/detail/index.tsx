/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/detail/index.tsx
 * @Description: 订单详情
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import SFLayout from '@/layouts';
import SFPayPanel from '@/components/SFPayPanel';
import DetailGoodsItem from '@/pages/order/componnets/DetailGoodsItem';
import OrderAddress from '@/pages/order/componnets/OrderAddress';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import classNames from 'classnames';
import SFImage from '@/components/SFImage';
import { navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';
import LogisticInfo from '@/pages/order/componnets/LogisticInfo';

import {
  BTN_TYPE_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  PAGE_TYPE_ENUM,
  REFUND_STATS_ENUM,
  PACKAGE_TYPE_ENUM,
} from '@/pages/order/types/index';
import { getIntAndDecimal } from '@/utils/tools';
import { bottomSafeArea } from '@/utils/screen';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { emit, useEventBus } from '@/libs/eventBus';
import { useOrderStore } from '@/store';
import { IOrderListItem, IGoodsItem, IBtnItem, DELIVER_METHOD_ENUM } from '../types/index';
import OrderButtons from '../componnets/OrderButtons';
import DetailStatus from './componnets/DetailStatus';
import { useOrderRelationInfoHook } from '../hooks/useOrderRelationInfoHook';
import { useOrderPopupHook } from '../hooks/useOrderPopupHook';
import CancelReasonPopup from '../componnets/CancelReasonPopup';
import PayChannelPopup from '../componnets/PayChannelPopup';
import ChangePricePopup from '../componnets/ChangePricePopup';
import { useOrderButtonHook } from '../hooks/useOrderButtonHook';
import ConcatSaler from './componnets/ConcatSaler';
import RefundAddressPopup from '../componnets/RefundAddressPopup';
import { useRefundInfo } from '../hooks/useRefundInfo';
import { deliverMethodList } from '../constant';
import SwitchDeliverMethod from '../componnets/SwitchDeliverMethod';
import ChangeAddressPopup from '../componnets/ChangeAddressPopup';
import './index.scss';

// 底部按钮
const bottomBtnPxHeight = 84;
const singText = 'single';

export default function OrderDetail() {
  const selectGoodsItem = useRef<IGoodsItem | null>(null);
  const clickedBtn = useRef<IBtnItem | null>(null);

  const {
    detailInfo,
    isPurchaseOrderPage,
    addressInfo,
    getOrderDetailInfo,
    setAddressInfo,
    onUpdateDeliverMethod,
  } = useOrderRelationInfoHook();
  const {
    showPopup,
    showPayPoup,
    showPricePoup,
    popupType,
    refundAddressShow,
    handleClosePopup,
    handleClosePayPopup,
    handleClosePricePopup,
    handleSetPopupType,
    handleOpenPayPopup,
    handleOpenPricePopup,
    setRefundAddressShow,
    changeAddressShow,
    setChangeAddressShow,
  } = useOrderPopupHook();
  const {
    refundInfo,
    refundAddressInfo,
    addressInfoRefresh,
    handleRefund,
    handleReceipt,
    getRefundAddress,
    setAddressInfoRefresh,
    setRefundAddressInfo,
  } = useRefundInfo();
  const { buttonList } = useOrderButtonHook(detailInfo, false, '');

  // 隐藏底部按钮
  const hideBottomBtn = useMemo(() => {
    if (!detailInfo) return false;
    return !buttonList.length;
  }, [detailInfo, buttonList]);

  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook({
    bottomHeight: hideBottomBtn ? 20 : 84,
  });
  const { params, path } = Taro.useRouter();

  useEffect(() => {
    if (addressInfoRefresh) {
      setRefundAddressShow(true);
      setAddressInfoRefresh(false);
    }
  }, [addressInfoRefresh]);

  useEffect(() => {
    if (
      detailInfo?.tradeOrderRefundDto?.refundState === REFUND_STATS_ENUM.applying &&
      !isPurchaseOrderPage &&
      !addressInfoRefresh
    ) {
      getRefundAddress();
    }
  }, [detailInfo]);

  const copyText = (str: string) => {
    Taro.setClipboardData({
      data: str, //要被复制的内容
      success: () => {
        //复制成功的回调函数
      },
    });
  };

  const getBtnType = (btnPosition: string, goodsItem: IOrderListItem | IGoodsItem) => {
    if (!detailInfo || !goodsItem) return BTN_TYPE_ENUM.Default;
    const { orderState, tradeOrderRefundDto = null } = detailInfo;
    // sku状态
    const skuOrderState = goodsItem.orderState;
    console.log('orderState', orderState, btnPosition);
    if (orderState === PURCHASE_ORDER_STATS_ENUM.PendingShipment) {
      //待发货
      if (btnPosition === singText) {
        // 商品SKU的按钮操作ToDo
        return skuOrderState === PURCHASE_ORDER_STATS_ENUM.Renfunded
          ? BTN_TYPE_ENUM.Refunding
          : BTN_TYPE_ENUM.ApplyRefund;
      }
      if (isPurchaseOrderPage) {
        return tradeOrderRefundDto ? BTN_TYPE_ENUM.ApplyRefund : BTN_TYPE_ENUM.ApplyRefund;
      } else {
        if (!tradeOrderRefundDto) {
          // 未退款
          return BTN_TYPE_ENUM.SendGoods;
        } else if (tradeOrderRefundDto.refundState === REFUND_STATS_ENUM.applying) {
          // 退款中
          return BTN_TYPE_ENUM.HandleAfterRefund;
        } else {
          // 退款完成
          return BTN_TYPE_ENUM.ViewRefundDetail;
        }
      }
    } else if (orderState === PURCHASE_ORDER_STATS_ENUM.PendingPayment) {
      //待付款
      if (isPurchaseOrderPage) {
        return btnPosition === singText ? BTN_TYPE_ENUM.Cancel : BTN_TYPE_ENUM.Payment;
      } else {
        return btnPosition === singText ? BTN_TYPE_ENUM.ChangePrice : BTN_TYPE_ENUM.Default;
      }
    } else if (orderState === PURCHASE_ORDER_STATS_ENUM.PendingReceipt) {
      //待收货
      return btnPosition === singText ? BTN_TYPE_ENUM.ReceiveGoods : BTN_TYPE_ENUM.ReceiveGoods;
    } else if (orderState === PURCHASE_ORDER_STATS_ENUM.Completed) {
      // 已完成
      if (btnPosition === singText) {
        // sku已退款
        return skuOrderState === PURCHASE_ORDER_STATS_ENUM.Renfunded
          ? BTN_TYPE_ENUM.Refunding
          : BTN_TYPE_ENUM.GoodsReveived;
      }
      return btnPosition === 'full' ? BTN_TYPE_ENUM.Default : BTN_TYPE_ENUM.GoodsReveived;
    } else if (orderState === PURCHASE_ORDER_STATS_ENUM.Cancelled) {
      // 已取消
      return btnPosition === singText ? BTN_TYPE_ENUM.Canceled : BTN_TYPE_ENUM.Default;
    } else if (orderState === PURCHASE_ORDER_STATS_ENUM.OrderRefunded) {
      // 已退款
      return btnPosition === singText
        ? BTN_TYPE_ENUM.ViewRefundDetail
        : BTN_TYPE_ENUM.ViewRefundDetail;
    }
    return BTN_TYPE_ENUM.Default;
  };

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

  // 签收提醒
  const renderSignFor = () => {
    return (
      <View className="box-border w-full px-16 py-8 mb-12 bg-FFF7E8">
        <Text className="text-FF7D00 text-14">
          签收提醒：包裹已签收，请及时开箱检查，如发现商品存在破损、空包、仿冒产品等质量问题，请务必在签收后48小时内发起售后申请，并上传有效的凭证，超时或手动确认后无法在系统中发起退款申请。
        </Text>
      </View>
    );
  };

  // 退款入口,采购订单
  const renderRefundEntry = () => {
    const gotoRefundPageDetail = (e: any) => {
      e.stopPropagation?.();
      let receiveId =
        Number(params?.orderPageType) === PAGE_TYPE_ENUM.PURCHASE_ORDER
          ? detailInfo?.sellerId
          : detailInfo?.buyerId;
      navigateTo({
        url: `/pages/order/refund/detail/index?orderNo=${detailInfo?.orderNo}&id=${detailInfo?.id}&refundNo=${detailInfo?.tradeOrderRefundDto?.refundNo}&receiveId=${receiveId}&orderPageType=${params?.orderPageType}&refundState=${detailInfo?.tradeOrderRefundDto?.refundState}`,
      });
    };
    return (
      <View
        className="box-border flex flex-row items-center justify-between px-8 mt-8 bg-white h-41 rounded-4"
        onClick={e => gotoRefundPageDetail(e)}
      >
        <Text className="font-semibold text-black text-12">退款详情</Text>
        <View className="flex flex-row items-center">
          <Text className="mr-4 text-2C2A2D text-12">
            {detailInfo?.tradeOrderRefundDto.refundStateDesc}
          </Text>
          <SvgImage name="svg_right-arrow" className="w-6 h-12" />
        </View>
      </View>
    );
  };

  // 待收货和已完成
  const recepitAndComplete = useMemo(() => {
    if (!detailInfo) return false;
    return [PURCHASE_ORDER_STATS_ENUM.PendingReceipt, PURCHASE_ORDER_STATS_ENUM.Completed].includes(
      detailInfo.orderState,
    );
  }, [detailInfo]);

  // 物鱼宝服务
  const renderWuyuBaoService = () => {
    const gotoWuyuPage = () => {
      if (!detailInfo?.orderState) return;
      if (recepitAndComplete) {
        navigateTo({
          url: `/pages/order/wuyubao/index?orderNo=${detailInfo?.orderNo}&shippingNo=${detailInfo?.shippingNo}&shippingCompanyCode=${detailInfo?.shippingCompanyCode}&isWyb=${detailInfo?.isWyb}&packageType=${PACKAGE_TYPE_ENUM.SELLER_PACKAGE}`,
        });
      }
    };

    return (
      <View
        className="box-border relative w-full pb-5 mt-8 border border-solid border-F8BF82 px-14 pt-25 bg-F8BF8233"
        onClick={() => gotoWuyuPage()}
      >
        <View className="flex flex-row justify-between">
          <Text className="text-945933 text-12 font-meduim">
            {Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER
              ? '你已订购物鱼宝服务，该商品先送到物鱼基地先进行质检和鉴定服务'
              : '买家已订购物鱼宝服务，该商品先送到物鱼基地先进行质检和鉴定服务'}
          </Text>
          {recepitAndComplete && <SvgImage name="svg_wuyu_arrow" className="w-8 ml-4 h-14" />}
        </View>

        <View className="absolute top-0 left-0 h-16 w-51">
          <SvgImage name="svg_order_wuyu-service-tag" className="h-16 w-51" />
        </View>

        <View className="absolute bottom-0 right-0 opacity-30">
          <SvgImage name="svg_order_wuyu-service" className="w-49 h-39" />
        </View>
      </View>
    );
  };

  // 商品列表
  const renderGoodsList = () => {
    const openPricePopup = (goodsItem: IGoodsItem) => {
      if (!goodsItem) return;
      selectGoodsItem.current = goodsItem;
      handleOpenPricePopup();
    };

    return (
      showGoodsItem() && (
        <View className="w-full mt-16">
          {detailInfo?.orderItemDtoList.length &&
            detailInfo.orderItemDtoList.map(item => {
              return (
                <View key={item.id}>
                  <View className="w-full border-b-1px">
                    {item && (
                      <DetailGoodsItem
                        goodsItem={item}
                        showButton={showButton}
                        btnType={getBtnType(singText, item)}
                        openPricePopup={() => openPricePopup(item)}
                        setPopupType={handleSetPopupType}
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

  // 物流信息
  const renderLogisticsTip = () => {
    return <LogisticInfo info={detailInfo} />;
  };

  const KeyValueItem: React.FC<any> = ({
    title,
    subTitle,
    value,
    className = 'mb-12',
    showSymbol = false,
    showCopy = false,
    showRightArrow = false,
    isValueType = 'number',
  }) => {
    const valueClass = classNames(
      'flex flex-row items-center justify-end  text-12 text-000',
      showSymbol ? 'font-normal' : 'font-normal',
    );

    const isNumber = typeof value === 'number';

    return (
      <View className={classNames('flex flex-row items-center justify-between pb-12 box-border')}>
        <View className="flex flex-row items-center">
          <Text className="text-000 text-12">{title}</Text>
          {subTitle && <Text className="ml-4 text-6A6A6A text-10">{subTitle}</Text>}
        </View>

        <View className={valueClass}>
          {showSymbol && <Text className="mr-4">¥</Text>}
          {isValueType !== 'number' && (
            <View className="flex flex-row items-end mr-4">
              <Text className="font-semibold text-black text-12">{value}</Text>
            </View>
          )}
          {isValueType === 'number' && (
            <View className="flex flex-row items-end mr-4">
              <Text className="font-semibold text-black text-12">{getIntAndDecimal(value)[0]}</Text>
              <Text className="font-semibold text-black text-10">{getIntAndDecimal(value)[1]}</Text>
            </View>
          )}
          {showCopy && (
            <View className="w-12 h-12" onClick={() => copyText(detailInfo?.orderNo || '')}>
              <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#6A6A6A" />
            </View>
          )}
          {showRightArrow && <SvgImage name="svg_right-arrow" className="w-6 h-12" />}
        </View>
      </View>
    );
  };

  const renderGoodsInfo = () => {
    return (
      <View className={classNames('box-border w-full px-8 pt-12 mt-8 bg-white rounded-4')}>
        <View
          className="flex flex-row items-center"
          onClick={() =>
            navigateTo({
              url: `/pages/goods/shop/index?id=${isPurchaseOrderPage ? detailInfo?.storeId : detailInfo?.buyerStoreId}`,
            })
          }
        >
          {detailInfo?.sellerLogo && (
            <Image
              src={isPurchaseOrderPage ? detailInfo.sellerLogo : detailInfo.buyerStoreLogo || ''}
              className="w-24 h-24 rounded-full"
            />
          )}
          <Text className="ml-8 font-medium text-000 text-14">
            {isPurchaseOrderPage ? detailInfo?.sellerName : detailInfo?.buyerStoreName}
          </Text>
          <SvgImage name="svg_right-arrow" className="w-6 h-12 ml-4" />
        </View>
        {showGoodsItem() && renderGoodsList()}
        {(detailInfo?.shippingNo || (detailInfo as any)?.tradeOrderShippingDto) &&
          renderLogisticsTip()}
        <View className="box-border w-full mt-8 bg-white">
          <KeyValueItem
            title="商品总价"
            subTitle={`共${detailInfo?.orderItemDtoList.length}件`}
            value={detailInfo?.goodsAmount}
            showSymbol
          />
          <KeyValueItem title="运费" value={detailInfo?.shippingAmount} showSymbol />
          <KeyValueItem title="物鱼宝服务" value={detailInfo?.wybAmount} showSymbol />
          {/* <KeyValueItem title="优惠金额" value={detailInfo?.discountAmount} showSymbol /> */}
          <KeyValueItem title="合计" value={detailInfo?.amount} showSymbol />
        </View>
      </View>
    );
  };

  const getDeliverMethodName = (deliveryType: DELIVER_METHOD_ENUM) => {
    return deliverMethodList.find(item => item.value === deliveryType)?.name;
  };

  // 其他信息
  const renderOtherInfo = useCallback(() => {
    console.log('detailInfo', detailInfo);
    if (!detailInfo) return;
    return (
      <View className="box-border w-full px-8 pt-12 mt-12 bg-white rounded-4">
        <KeyValueItem title="订单编号" isValueType="string" value={detailInfo?.orderNo} showCopy />
        <KeyValueItem
          title="发货方式"
          isValueType="string"
          value={getDeliverMethodName(detailInfo.deliveryType as DELIVER_METHOD_ENUM)}
        />
        {detailInfo?.payTypeName && (
          <KeyValueItem
            title="支付方式"
            isValueType="string"
            value={detailInfo.payTypeName}
            showRightArrow={false}
          />
        )}
        <KeyValueItem
          title="创建时间"
          isValueType="string"
          value={detailInfo?.gmtCreate}
          showRightArrow={false}
        />
        {detailInfo?.cancelReason && (
          <KeyValueItem
            title="取消原因"
            isValueType="string"
            value={detailInfo.cancelReason}
            showRightArrow={false}
          />
        )}
        {detailInfo?.payTime && (
          <KeyValueItem
            title="付款时间"
            isValueType="string"
            value={detailInfo.payTime}
            showRightArrow={false}
          />
        )}
        {detailInfo?.deliveryTime && (
          <KeyValueItem
            title="发货时间"
            isValueType="string"
            value={detailInfo.deliveryTime}
            showRightArrow={false}
          />
        )}
        {detailInfo?.paySeparateTime && (
          <KeyValueItem
            title="结算时间"
            isValueType="string"
            value={detailInfo.paySeparateTime}
            showRightArrow={false}
          />
        )}
      </View>
    );
  }, [detailInfo]);

  const isOnlyOne = useMemo(() => {
    if (!detailInfo) return false;
    const { orderState, tradeOrderRefundDto } = detailInfo;
    if (!tradeOrderRefundDto) {
      return ![
        PURCHASE_ORDER_STATS_ENUM.PendingPayment,
        PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
      ].includes(orderState);
    } else {
      return false;
    }
  }, [detailInfo]);

  // 待付款
  const showButton = useMemo(() => {
    return (
      detailInfo?.orderState === PURCHASE_ORDER_STATS_ENUM.PendingPayment && !isPurchaseOrderPage
    );
  }, [detailInfo?.orderState]);

  const handleConfirmDeliverMethod = async (val: DELIVER_METHOD_ENUM) => {
    if (!detailInfo) return;
    onUpdateDeliverMethod({
      orderNo: detailInfo.orderNo,
      deliveryTypeCode: val,
    });
  };

  // 底部按钮
  const renderBottom = () => {
    const handleDetailSetPopupType = data => {
      const { type, btnItem } = data;
      clickedBtn.current = btnItem;
      handleSetPopupType(type);
    };

    const handleDetailOpenPayPopup = data => {
      const { btnItem } = data;
      clickedBtn.current = btnItem;
      handleOpenPayPopup();
    };

    return (
      detailInfo &&
      !hideBottomBtn &&
      getBtnType('full', detailInfo) > -1 && (
        <View
          className={classNames(
            'box-border flex flex-row items-center justify-end w-full px-8 bg-white',
            'h-84',
          )}
        >
          <OrderButtons
            className="h-36"
            orderItem={detailInfo}
            onlyOne={isOnlyOne}
            btnType={getBtnType('full', detailInfo)}
            setPopupType={data => handleDetailSetPopupType(data)}
            openPayPopup={data => handleDetailOpenPayPopup(data)}
            refreshOrder={() => handleRefreshPage(detailInfo)}
            handleRefund={handleRefund}
            handleReceipt={handleReceipt}
            openAddressPopup={async () => {
              setRefundAddressShow(true);
            }}
          />
        </View>
      )
    );
  };

  const handleRefreshPage = async (info: IOrderListItem) => {
    await getOrderDetailInfo();
    emit('refresh-order-list', { id: info.id, btnItem: clickedBtn.current as IBtnItem });
  };

  // 监听地址
  useEventBus('select-address', ({ address: _address }) => {
    if (useOrderStore.getState().selectAddressTarget === 'orderDetail') {
      setRefundAddressInfo(_address as any);
      setAddressInfoRefresh(true);
    }
    setAddressInfo(_address);
    setChangeAddressShow(true);
  });

  // 快递订单仅售卖订单和除待付款待发货外展示地址信息
  const showOrderAddress = useMemo(() => {
    if (!detailInfo) return false;
    return (
      (!isPurchaseOrderPage ||
        ![
          PURCHASE_ORDER_STATS_ENUM.PendingPayment,
          PURCHASE_ORDER_STATS_ENUM.PendingShipment,
        ].includes(detailInfo.orderState)) &&
      detailInfo.deliveryType !== DELIVER_METHOD_ENUM.SELFPICKUP
    );
  }, [detailInfo]);

  const handleConfirmChangeAddress = async () => {
    if (!detailInfo) return;
    if (!addressInfo?.id) {
      Taro.showToast({
        title: '请选择地址',
        icon: 'none',
      });
      return;
    }
    await onUpdateDeliverMethod({
      orderNo: detailInfo.orderNo,
      deliveryTypeCode: DELIVER_METHOD_ENUM.EXPRESS,
      userAddressId: addressInfo?.id,
    });
    setChangeAddressShow(false);
  };

  Taro.useDidShow(() => {
    getOrderDetailInfo();
  });

  const handleOpenAddressPopup = async () => {
    await useOrderStore.getState().getDefaultAddress();
    setAddressInfo(useOrderStore.getState().address as any);
    setChangeAddressShow(true);
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '订单详情', showLeftIcon: true, leftIcon: 'back' }}
    >
      <ScrollView
        className={classNames('box-border w-full bg-EFEFEF')}
        scrollY
        enableFlex
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
        style={{ height: scrollViewMaxHeight }}
      >
        {detailInfo && (
          <View className="box-border h-full pb-12">
            <View className="box-border relative w-full">
              <View>
                <View className="absolute top-0 left-0 z-0 w-full h-120">
                  <SFImage
                    src="https://static.wuyushepin.com/static/img/0910-LNEsgI.png"
                    className="h-120 w-375"
                    cdnWidth={375}
                  />
                </View>
                <DetailStatus detailInfo={detailInfo} />
                <View className="box-border relative px-8 z-1">
                  {detailInfo?.orderState === PURCHASE_ORDER_STATS_ENUM.PendingReceipt &&
                    Boolean(detailInfo.isSign === 1) &&
                    renderSignFor()}
                  {showOrderAddress ? (
                    <OrderAddress detailInfo={detailInfo} />
                  ) : (
                    <SwitchDeliverMethod
                      address={
                        {
                          userId: detailInfo.buyerId,
                          sellerId: detailInfo.sellerId,
                          addressType: 0,
                          name: detailInfo.shippingName,
                          phoneNumber: detailInfo.shippingPhone,
                          userAddress: `${detailInfo.shippingProvince} ${detailInfo.shippingCity} ${detailInfo.shippingDistrict} ${detailInfo.shippingAddress}`,
                          id: detailInfo.shippingAddressId,
                        } as any
                      }
                      orderStatus={detailInfo.orderState}
                      deliveryType={detailInfo.deliveryType}
                      isWyb={detailInfo.isWyb}
                      detailInfo={detailInfo}
                      openAddressPopup={async () => {
                        handleOpenAddressPopup();
                      }}
                      onConfirm={(val: DELIVER_METHOD_ENUM) => {
                        handleConfirmDeliverMethod(val);
                      }}
                    />
                  )}
                  {detailInfo?.isWyb === 1 && renderWuyuBaoService()}
                  {detailInfo?.tradeOrderRefundDto && renderRefundEntry()}
                  {renderGoodsInfo()}
                  <ConcatSaler
                    btnText={isPurchaseOrderPage ? '联系卖家' : '联系买家'}
                    receiveId={isPurchaseOrderPage ? detailInfo.sellerId : detailInfo.buyerId}
                    orderId={String(detailInfo.id)}
                    orderPageType={params.orderPageType as any}
                  />
                  {renderOtherInfo()}
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
      {renderBottom()}

      {detailInfo &&
        [
          PURCHASE_ORDER_STATS_ENUM.PendingPayment,
          PURCHASE_ORDER_STATS_ENUM.PendingShipment,
        ].includes(detailInfo.orderState) &&
        isPurchaseOrderPage && (
          <CancelReasonPopup
            popupType={popupType}
            show={showPopup}
            orderItem={detailInfo}
            onClose={handleClosePopup}
            refreshOrder={() => handleRefreshPage(detailInfo)}
          />
        )}
      {detailInfo &&
        [PURCHASE_ORDER_STATS_ENUM.PendingPayment].includes(detailInfo.orderState) &&
        isPurchaseOrderPage && (
          <SFPayPanel
            amountPrice={detailInfo.amount}
            orderSn={detailInfo.orderNo}
            orderId={detailInfo.id}
            isOpened={showPayPoup}
            onClose={() => {
              handleClosePayPopup();
            }}
          />
        )}
      {detailInfo &&
        [PURCHASE_ORDER_STATS_ENUM.PendingPayment].includes(detailInfo.orderState) &&
        !isPurchaseOrderPage && (
          <ChangePricePopup
            goodsItem={selectGoodsItem.current as IGoodsItem}
            show={showPricePoup}
            onClose={handleClosePricePopup}
            refreshOrder={() => handleRefreshPage(detailInfo)}
          />
        )}
      {!isPurchaseOrderPage && (
        <RefundAddressPopup
          show={refundAddressShow}
          info={refundAddressInfo}
          onClose={() => {
            setRefundAddressShow(false);
            setAddressInfoRefresh(false);
          }}
          onConfirm={(val: { deliveryType: DELIVER_METHOD_ENUM }) => {
            handleRefund(
              { orderNo: detailInfo?.orderNo, refundAddressId: refundAddressInfo?.id, ...val },
              () => {
                handleRefreshPage(detailInfo as IOrderListItem);
              },
            );
            setRefundAddressShow(false);
            setAddressInfoRefresh(false);
          }}
        />
      )}
      {isPurchaseOrderPage && (
        <ChangeAddressPopup
          show={changeAddressShow}
          info={addressInfo as any}
          onClose={() => setChangeAddressShow(false)}
          onConfirm={() => {
            handleConfirmChangeAddress();
          }}
        />
      )}
    </SFLayout>
  );
}
