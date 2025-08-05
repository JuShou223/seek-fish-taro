/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/OrderButtons.tsx
 * @Description: 订单操作按钮
 */
import React, { useMemo, useRef } from 'react';
import type { IGlobalComponent } from '@/types/global';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { navigateTo } from '@/utils/router';
import {
  BTN_TYPE_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  PAGE_TYPE_ENUM,
  POPUP_TYPE_ENUM,
  IOrderListItem,
  IGoodsItem,
  type IBtnItem,
  IAfterSaleTypes,
  REFUND_STATS_ENUM,
  DELIVER_METHOD_ENUM,
} from '@/pages/order/types/index';
import classNames from 'classnames';
import request from '@/utils/request';
import CountDown from './CountDown';
import { useOrderRelationInfoHook } from '../hooks/useOrderRelationInfoHook';
import { useOrderButtonHook } from '../hooks/useOrderButtonHook';
import AfterSaleApply from '../aftersale/apply';

interface IOrderButtonProps extends IGlobalComponent {
  classNames?: any;
  style?: any;
  children?: React.ReactNode;
  orderItem: IOrderListItem | IGoodsItem;
  onlyOne?: boolean;
  btnType?: number; // 与onlyOne一起使用，只展示一个按钮
  outBtnStyle?: string; // 外部btnStyle，更换按钮UI
  setPopupType?: any;
  openPayPopup?: any;
  openPricePopup?: any;
  openAddressPopup: any;
  refreshOrder?: any;
  handleRefund?: any;
  handleReceipt?: any;
}

const OrderButtons: React.FC<IOrderButtonProps> = ({
  className,
  style,
  orderItem,
  onlyOne = false,
  btnType,
  outBtnStyle,
  setPopupType,
  openPayPopup,
  openPricePopup,
  openAddressPopup,
  refreshOrder,
  handleRefund,
  handleReceipt,
}) => {
  const { buttonList, isInit } = useOrderButtonHook(orderItem, onlyOne, btnType);
  const { getDiff } = useOrderRelationInfoHook();

  const { params }: any = Taro.useRouter();

  const isPurchaseOrderPage = useMemo(() => {
    console.log('isPurchaseOrderPage params', params);
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  const { isOrderListPage, commonGoodsDeliver } = useOrderRelationInfoHook();

  const showCountDown = useMemo(() => {
    return (
      orderItem.orderState === PURCHASE_ORDER_STATS_ENUM.PendingPayment &&
      isPurchaseOrderPage &&
      isOrderListPage() &&
      getDiff(orderItem.closedTime) > 0
    );
  }, [orderItem.orderState]);

  const rootClass = classNames(
    'flex flex-row  w-full box-border',
    showCountDown ? 'justify-between' : 'justify-end',
  );
  const defaultBtnClass = classNames(
    'px-16 py-8 text-14 rounded-4 box-border',
    isOrderListPage() ? 'h-32' : ' h-38',
  );

  const getBtnClass = (btnStyle: string) => {
    const newBtnStyle = outBtnStyle && btnStyle !== 'disabled' ? outBtnStyle : btnStyle;
    return classNames(
      'flex flex-row items-center justify-center ml-8 box-border pl-16 pr-16',
      newBtnStyle === 'line' ? 'border rounded-4 border-BDC5CD border-solid bg-white ' : '',
      newBtnStyle === 'bg-full' ? 'bg-black rounded-4  border border-solid border-black' : '',
      newBtnStyle === 'disabled' ? 'bg-F3F5F7 rounded-4' : '',
      className ? className : defaultBtnClass,
    );
  };

  const getLabelClass = (btnStyle: string) => {
    const newBtnStyle = outBtnStyle && btnStyle !== 'disabled' ? outBtnStyle : btnStyle;
    return classNames(
      'text-14 leading-15',
      newBtnStyle === 'line' ? 'text-2C2A2D font-medium' : '',
      newBtnStyle === 'bg-full' ? 'text-white font-medium' : '',
      newBtnStyle === 'disabled' ? 'text-BDBDBD font-medium' : '',
    );
  };

  const btnClick = async (btnItem: IBtnItem, e) => {
    e.stopPropagation?.();
    const { btnType: clickBtnType } = btnItem;
    const { orderNo, orderState, id, isWyb, tradeOrderRefundDto, buyerId, sellerId, deliveryType } =
      orderItem as IOrderListItem;
    console.log('orderItem:', orderItem);
    if (clickBtnType === BTN_TYPE_ENUM.Payment) {
      console.log('去付款');
      openPayPopup({ btnItem });
    } else if (clickBtnType === BTN_TYPE_ENUM.Cancel) {
      console.log('取消');
      setPopupType({ type: POPUP_TYPE_ENUM.Cancel, btnItem });
    } else if (clickBtnType === BTN_TYPE_ENUM.ApplyRefund) {
      console.log('申请退款');
      setPopupType({ type: POPUP_TYPE_ENUM.Refund, btnItem });
    } else if (clickBtnType === BTN_TYPE_ENUM.SendGoods) {
      console.log('去发货');
      if (isOrderListPage()) {
        navigateTo({
          url: `/pages/order/detail/index?id=${orderItem.id}&status=${orderItem.orderState}&orderPageType=${params?.orderPageType || 2}`,
        });
      } else {
        if (
          (orderItem as IOrderListItem).deliveryType === DELIVER_METHOD_ENUM.SELFPICKUP &&
          !isWyb
        ) {
          Taro.showModal({
            title: '确认商品发货',
            content: '请在买家自提后手动确认发货',
            confirmText: '确定',
            confirmColor: '#007AFF',
            cancelText: '取消',
          }).then(async res => {
            if (res.confirm) {
              const deliverRes = await commonGoodsDeliver({ orderNo: orderItem.orderNo });
              if (deliverRes) {
                refreshOrder({ id, btnItem: { isDelete: true } as any });
              }
            }
          });
        } else {
          navigateTo({
            url: `/pages/order/deliver/index?id=${id}&orderPageType=${params?.orderPageType || 2}&orderNo=${orderNo}&isWyb=${isWyb}&deliveryType=${deliveryType}`,
          });
        }
      }
    } else if (clickBtnType === BTN_TYPE_ENUM.ReceiveGoods) {
      if (isPurchaseOrderPage) {
        if (
          !tradeOrderRefundDto ||
          tradeOrderRefundDto?.refundState === REFUND_STATS_ENUM.completed
        ) {
          Taro.showModal({
            title: '确认收货',
            content: '为保障售后权益，请检查后再确认收货', // 内容
            confirmText: '确定',
            confirmColor: '#007AFF',
            cancelText: '取消',
            async success(result) {
              if (result.confirm) {
                const { res, err } = await request.post(
                  'trade-service/v1/tradeOrder/confirmReceipt',
                  { orderNo },
                );
                if (!err) {
                  Taro.showToast({ title: '确认收货成功', icon: 'none' });
                }
                refreshOrder({ id, btnItem });
              }
            },
          });
        } else {
          Taro.showToast({
            icon: 'none',
            title: '退款/售后申请未完成，请撤销申请或完成退款后再确认收货',
          });
          return;
        }
      } else {
        handleReceipt({ ...orderItem }, () => {
          refreshOrder({ id, btnItem });
        });
      }
    } else if ([BTN_TYPE_ENUM.Refunding, BTN_TYPE_ENUM.ViewRefundDetail].includes(clickBtnType)) {
      let receiveId =
        Number(params?.orderPageType) === PAGE_TYPE_ENUM.PURCHASE_ORDER ? sellerId : buyerId;
      navigateTo({
        url: `/pages/order/refund/detail/index?orderPageType=${params?.orderPageType || 2}&orderNo=${orderNo}&id=${id}&refundNo=${tradeOrderRefundDto?.refundNo}&receiveId=${receiveId}&refundState=${tradeOrderRefundDto?.refundState}`,
      });
    } else if (clickBtnType === BTN_TYPE_ENUM.ChangePrice) {
      console.log('改价');
      if (isOrderListPage()) {
        navigateTo({
          url: `/pages/order/detail/index?id=${id}&status=${orderState}&orderPageType=${params?.orderPageType || 2}`,
        });
      } else {
        openPricePopup();
      }
    } else if (clickBtnType === BTN_TYPE_ENUM.ConcatSaler) {
      const receiveId = isPurchaseOrderPage ? sellerId : buyerId;
      let path = `/pages/im/chat/index?receiveId=${receiveId}&orderId=${id}&orderPageType=${params?.orderPageType}`;
      navigateTo({ url: path });
    } else if (clickBtnType === BTN_TYPE_ENUM.AfterRefund) {
      let path = `/pages/order/aftersale/apply/index?orderId=${id}&orderPageType=${params?.orderPageType}`;
      navigateTo({ url: path });
    } else if (clickBtnType === BTN_TYPE_ENUM.HandleAfterRefund) {
      const { tradeOrderRefundDto: afterOrderReturnDto } = orderItem as IOrderListItem;
      if (afterOrderReturnDto.refundScene === IAfterSaleTypes.REFUND_ONLY) {
        handleRefund({ orderNo }, () => {
          refreshOrder({ id, btnItem });
        });
      } else {
        openAddressPopup();
      }
    }
  };

  return (
    <View>
      {isInit && (
        <View className={rootClass}>
          {showCountDown && (
            <View className="flex flex-row items-center text-12">
              <Text>剩余</Text>
              <CountDown diff={getDiff(orderItem.closedTime)} />
              <Text>自动关闭</Text>
            </View>
          )}
          <View className="flex flex-row items-center justify-end">
            {buttonList.length > 0 &&
              buttonList.map(item => {
                return (
                  <View
                    className={getBtnClass(item.btnStyle)}
                    key={item.btnType}
                    onClick={e => btnClick(item, e)}
                  >
                    <Text className={getLabelClass(item.btnStyle)}>{item.label}</Text>
                  </View>
                );
              })}
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(OrderButtons);
