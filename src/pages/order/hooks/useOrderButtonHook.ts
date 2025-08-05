/*
 * @Author: bruce
 * @Date: 2024-08-25 11:43:50
 * @FilePath: /seek-fish-taro/src/pages/order/hooks/useOrderButtonHook.ts
 * @Description:
 */
import React, { useEffect, useMemo, useState, useRef } from 'react';
import Taro from '@tarojs/taro';
import {
  BTN_TYPE_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  PAGE_TYPE_ENUM,
  REFUND_STATS_ENUM,
  type IBtnItem,
} from '@/pages/order/types/index';

const purchaseButtonList: IBtnItem[] = [
  {
    btnType: BTN_TYPE_ENUM.Cancel,
    code: 'Cancel',
    label: '取消',
    btnStyle: 'line',
    sort: 1,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.PendingPayment],
    refundShow: false,
    returnStatusList: [],
    isDelete: true,
  },
  {
    btnType: BTN_TYPE_ENUM.Payment,
    code: 'Payment',
    label: '去付款',
    btnStyle: 'bg-full',
    sort: 2,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.PendingPayment],
    refundShow: false,
    returnStatusList: [],
    isDelete: true,
  },
  {
    btnType: BTN_TYPE_ENUM.ReceiveGoods,
    code: 'ReceiveGoods',
    label: '确认收货',
    btnStyle: 'bg-full',
    sort: 3,
    relationStatusList: [
      PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    refundShow: false,
    returnStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    isDelete: true,
  },
  {
    btnType: BTN_TYPE_ENUM.ApplyRefund,
    code: 'ApplyRefund',
    label: '申请退款',
    btnStyle: 'bg-full',
    sort: 4,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.PendingShipment],
    refundShow: false,
    returnStatusList: [],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.GoodsReveived,
    code: 'GoodsReveived',
    label: '已收货',
    btnStyle: 'disabled',
    sort: 5,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.Completed],
    refundShow: false,
    returnStatusList: [],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.Canceled,
    code: 'Canceled',
    label: '已取消',
    btnStyle: 'disabled',
    sort: 6,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.Cancelled],
    refundShow: false,
    returnStatusList: [],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.ConcatSaler,
    code: 'ConcatSaler',
    label: '联系卖家',
    btnStyle: 'line',
    sort: 111,
    relationStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
      PURCHASE_ORDER_STATS_ENUM.OrderRefunded,
    ],
    refundShow: true,
    returnStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.ViewRefundDetail,
    code: 'ViewRefundDetail',
    label: '查看详情',
    btnStyle: 'bg-full',
    sort: 8,
    relationStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
      PURCHASE_ORDER_STATS_ENUM.OrderRefunded,
    ],
    refundShow: true,
    returnStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.AfterRefund,
    code: 'AfterRefund',
    label: '申请退款',
    btnStyle: 'line',
    sort: 112,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.PendingReceipt],
    refundShow: false,
    returnStatusList: [],
    isDelete: false,
  },
];

const saleButtonList: IBtnItem[] = [
  {
    btnType: BTN_TYPE_ENUM.ChangePrice,
    code: 'ChangePrice',
    label: '改价',
    btnStyle: 'line',
    sort: 111,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.PendingPayment],
    refundShow: false,
    returnStatusList: [],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.SendGoods,
    code: 'SendGoods',
    label: '发货',
    btnStyle: 'bg-full',
    sort: 1,
    relationStatusList: [PURCHASE_ORDER_STATS_ENUM.PendingShipment],
    refundShow: false,
    returnStatusList: [],
    isDelete: true,
  },
  {
    btnType: BTN_TYPE_ENUM.ConcatSaler,
    code: 'SalerConcatSaler',
    label: '联系买家',
    btnStyle: 'line',
    sort: 112,
    relationStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
      PURCHASE_ORDER_STATS_ENUM.OrderRefunded,
    ],
    refundShow: true,
    returnStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.ViewRefundDetail,
    code: 'SalerViewRefundDetail',
    label: '查看详情',
    btnStyle: 'bg-full',
    sort: 111,
    relationStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
      PURCHASE_ORDER_STATS_ENUM.OrderRefunded,
    ],
    refundShow: true,
    returnStatusList: [
      REFUND_STATS_ENUM.applying,
      REFUND_STATS_ENUM.refunding,
      REFUND_STATS_ENUM.completed,
      REFUND_STATS_ENUM.rejected,
      REFUND_STATS_ENUM.tobeReturned,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.HandleAfterRefund,
    code: 'SalerHandleAfterRefund',
    label: '处理申请',
    btnStyle: 'bg-full',
    sort: 3,
    relationStatusList: [
      PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
      PURCHASE_ORDER_STATS_ENUM.PendingShipment,
      REFUND_STATS_ENUM.applying,
    ],
    refundShow: true,
    returnStatusList: [REFUND_STATS_ENUM.applying],
    isDelete: false,
  },
  {
    btnType: BTN_TYPE_ENUM.ReceiveGoods,
    code: 'ReceiveGoods',
    label: '确认收货',
    btnStyle: 'bg-full',
    sort: 4,
    relationStatusList: [
      PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
      REFUND_STATS_ENUM.goodsReturnring,
      REFUND_STATS_ENUM.returnCompleted,
    ],
    refundShow: true,
    returnStatusList: [REFUND_STATS_ENUM.goodsReturnring, REFUND_STATS_ENUM.returnCompleted],
    isDelete: false,
  },
];

export const useOrderButtonHook = (orderItem, onlyOne, btnType) => {
  const [buttonList, setButtonList] = useState<IBtnItem[]>([]);
  const [isInit, setIsInit] = useState(false);
  const { params } = Taro.useRouter();

  const isPurchaseOrderPage = useMemo(() => {
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  const filteRefundBtnList = (btnlist, info) => {
    if (!info.tradeOrderRefundDto) {
      return btnlist.filter(item => !item.refundShow);
    } else {
      return btnlist.filter(item => {
        // if (item.code === 'ReceiveGoods' && Number(info.isConfirmReceipt) === 1) {
        //   return item;
        // }

        if (
          item.returnStatusList.length > 0 &&
          item.returnStatusList.includes(info.tradeOrderRefundDto?.refundState)
        ) {
          return item;
        }
      });
    }
  };

  useEffect(() => {
    if (!orderItem) return;
    let showButtonList: any = [];
    const { orderState, tradeOrderRefundDto = null } = orderItem;
    const defaultBtnList = isPurchaseOrderPage ? purchaseButtonList : saleButtonList;
    // 有退款信息
    const curOrderPageButtonList = filteRefundBtnList(defaultBtnList, orderItem);
    console.log('btnList', curOrderPageButtonList);
    if (onlyOne) {
      //只展示一个按钮
      // 过滤对应订单状态的按钮
      showButtonList = curOrderPageButtonList.filter((defBtnItem: IBtnItem) => {
        return defBtnItem.btnType === btnType;
      });
    } else {
      // 过滤对应订单状态的按钮
      showButtonList = curOrderPageButtonList
        .filter((defBtnItem: IBtnItem) => {
          return (
            defBtnItem.relationStatusList.includes(orderState) && defBtnItem.btnStyle !== 'disabled'
          );
        })
        .sort((a: IBtnItem, b: IBtnItem) => b.sort - a.sort);
    }
    console.log('showButtonList::', showButtonList);
    setButtonList(showButtonList);
    setIsInit(true);
  }, [orderItem]);

  return {
    buttonList,
    isInit,
  };
};
