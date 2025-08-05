/*
 * @Author: bruce
 * @Date: 2024-12-29 16:57:44
 * @FilePath: /seek-fish-taro/src/pages/im/hooks/useOrder.ts
 * @Description:
 */

import { sendMessage } from '@/libs/openim';
import { PAGE_TYPE_ENUM } from '@/pages/order/types';
import { useUserStore } from '@/store';
import { useMessageStore } from '@/store/message';
import { isRN } from '@/utils/platform';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import Taro from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const limit = 10;
const sortData: {
  title: string;
  showSort: boolean;
  value: number;
}[] = [
  {
    title: '采购',
    showSort: false,
    value: 1,
  },
  {
    title: '售卖',
    showSort: false,
    value: 2,
  },
  {
    title: '受托',
    showSort: false,
    value: 3,
  },
  {
    title: '寄售',
    showSort: false,
    value: 4,
  },
];

export function useOrder() {
  const [orderList, setOrderList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [curIndex, setCurIndex] = useState(0);
  const [orderCardShow, setOrderCardShow] = useState(false);
  const [orderListShow, setOrderListShow] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  const [orderInfo, setOrderInfo] = useState<any>([]);
  const [transProp, setTransProp] = useState<any>(null);
  const hasMore = useMemo(() => orderList.length < total, [orderList, total]);
  const pageNo = useRef(1);

  const { params }: any = Taro.useRouter();

  const updateOneMessage = useMessageStore(state => state.updateOneMessage);
  const userStore = useUserStore();

  const handleTabChange = (index: number) => {
    pageNo.current = 1;
    setOrderList([]);
    setCurIndex(index);
    onGetOrderList(index);
  };

  // 获取收藏夹商品
  const onGetOrderList = async index => {
    const body: Record<string, number | string> = {
      pageNo: pageNo.current,
      limit,
      revicerId: params.receiveId,
      senderId: userStore.userid,
      messageOrderType: sortData[index].value,
    };
    const { res, err } = await request.post('trade-service/v1/tradeOrder/messageOrderAggregate', {
      ...body,
    });
    if (!err) {
      const { total: _total, records = [] } = res;
      setTotal(_total);
      if (pageNo.current === 1) {
        setOrderList([...records]);
      } else {
        setOrderList([...orderList, ...records]);
      }
      if (!orderListShow) {
        setOrderListShow(true);
      }
    }
  };

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      onGetOrderList(curIndex);
    }
  };

  const sendOrderCard = async (info, cb) => {
    const sendMessageRes = await sendMessage({
      recvID: params.receiveId,
      exInfo: {
        data: 'orderCard',
        extension: JSON.stringify(info),
        description: '',
      },
    });
    console.log('sendGoodsCard sendMessageRes:', sendMessageRes);
    if (sendMessageRes) {
      await updateOneMessage(sendMessageRes, true);
      cb();
      setOrderCardShow(false);
    }
  };

  const onGetOrderInfo = async id => {
    let fullRes;
    const orderPageType = Number(params.orderPageType);
    if (orderPageType === PAGE_TYPE_ENUM.ENTRUST_ORDER) {
      fullRes = await request.get<any>('trade-service/commissionOrder/info', {
        commissionOrderNo: id,
      });
      const { commissionOrderNo, commissionAmount, commissionOrderItemDtoList } = fullRes.res;
      setTransProp({
        skuPic: commissionOrderItemDtoList[0].skuPic,
        amount: commissionAmount,
        orderNo: commissionOrderNo,
        orderItemDtoList: commissionOrderItemDtoList,
        id,
        orderPageType: PAGE_TYPE_ENUM.ENTRUST_ORDER,
      });
    } else if (orderPageType === PAGE_TYPE_ENUM.CONSIGN_ORDER) {
      fullRes = await request.get<any>('trade-service/v/consignmentSettle/get', {
        id,
      });
      const { settleAmount, commissionOrderNo, commissionOrderItemDtoList } = fullRes.res;
      setTransProp({
        skuPic: commissionOrderItemDtoList[0].skuPic,
        amount: settleAmount,
        orderNo: commissionOrderNo,
        orderItemDtoList: commissionOrderItemDtoList,
        id,
        orderPageType: PAGE_TYPE_ENUM.CONSIGN_ORDER,
      });
    } else {
      fullRes = await request.get<any>('trade-service/v1/tradeOrder/get', {
        id,
        isSeller: orderPageType === PAGE_TYPE_ENUM.PURCHASE_ORDER ? 0 : 1,
      });
      const { amount, orderNo, orderItemDtoList } = fullRes.res;
      setTransProp({
        skuPic: orderItemDtoList[0].skuPic,
        amount,
        orderNo,
        orderItemDtoList,
        id,
        orderPageType: orderPageType === PAGE_TYPE_ENUM.PURCHASE_ORDER ? 0 : 1,
      });
    }
    const { res, err } = fullRes;
    if (!err) {
      setOrderInfo(res);
      setOrderCardShow(true);
    }
  };

  const goToOrderDetailPage = (pageType, info) => {
    const { orderNo, orderState, id } = info;
    let url = '';
    if (pageType === PAGE_TYPE_ENUM.ENTRUST_ORDER) {
      url = `/pages/order/entrusted/detail/index?commissionOrderNo=${orderNo}`;
    } else if (pageType === PAGE_TYPE_ENUM.CONSIGN_ORDER) {
      url = `/pages/order/consign/detail/index?id=${id}`;
    } else {
      url = `/pages/order/detail/index?id=${id}&status=${orderState}&orderPageType=${pageType}`;
    }
    navigateTo({
      url,
    });
  };

  useEffect(() => {
    if (params.orderId) {
      setOrderId(params.orderId);
      onGetOrderInfo(params.orderId);
    } else {
      setOrderCardShow(false);
    }
  }, []);

  return {
    orderList,
    curIndex,
    orderCardShow,
    orderListShow,
    orderId,
    orderInfo,
    transProp,
    sortData,
    onGetOrderList,
    handleTabChange,
    onScrollToLower,
    goToOrderDetailPage,
    sendOrderCard,
    setOrderListShow,
    setOrderCardShow,
  };
}
