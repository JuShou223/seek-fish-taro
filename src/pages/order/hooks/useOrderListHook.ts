/*
 * @Author: bruce
 * @Date: 2024-08-25 11:43:50
 * @FilePath: /seek-fish-taro/src/pages/order/hooks/useOrderListHook.ts
 * @Description: 订单列表
 */
import request from '@/utils/request';
import { useCallback, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { useUserStore } from '@/store/user';
import { useOrderStore } from '@/store/order';
import {
  IBtnItem,
  PAGE_TYPE_ENUM,
  POPUP_TYPE_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  type IOrderListItem,
  type IShippingInfo,
} from '../types/index';

interface IPageResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  totalPage: number;
}

interface IRefreshPage {
  id: number; // 订单id
  curIndex: number; // 订单列表tab索引
  btnItem: IBtnItem;
  orderPageType?: number; // 页面类型，区分订单类型
}

const limit = 10;
export const useOrderListHook = () => {
  const pageNo = useRef(1);
  const orderNo = useRef('');
  const orderState = useRef('');
  const [list, setList] = useState<IOrderListItem[]>([]);
  // 下拉底部加载更多
  const [total, setTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const userStore = useUserStore();
  // 不要删
  const { orderList } = useOrderStore(state => state);

  const { params, path }: any = Taro.useRouter();

  const isPurchaseOrderPage = useMemo(() => {
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  const initOrderList = async () => {
    const body: Record<string, number | string | string[]> = {
      pageNo: pageNo.current,
      limit,
      orderNo: orderNo.current,
    };
    // 已完成tab需要筛选已完成、已取消、已退款
    if (orderState.current === PURCHASE_ORDER_STATS_ENUM.Completed) {
      body.orderStateList = [
        orderState.current,
        PURCHASE_ORDER_STATS_ENUM.Cancelled,
        // PURCHASE_ORDER_STATS_ENUM.Renfunded,
      ];
    } else {
      body.orderState = orderState.current;
    }
    let listRes;
    if (isPurchaseOrderPage) {
      const buyerId = userStore?.userInfo?.userid;
      listRes = await request.post<IPageResponse<IOrderListItem>>(
        'trade-service/v1/tradeOrder/purchase/order/page',
        { ...body, buyerId },
      );
    } else {
      // const sellerId = 2001;
      const sellerId = userStore?.userInfo?.sellerId;
      listRes = await request.post<IPageResponse<IOrderListItem>>(
        'trade-service/v1/tradeOrder/sales/order/page',
        { ...body, sellerId },
      );
    }

    if (listRes.res) {
      const { totalPage, size, current, total: _total, records = [] } = listRes.res;
      setTotal(_total);
      if (pageNo.current === 1) {
        handleSetList([...records]);
      } else {
        handleSetList([...list, ...records]);
      }
    }
  };

  const handleSetList = (data: any) => {
    setList(data);
    useOrderStore.setState({ orderList: data });
  };

  const isOrderListPage = () => {
    return path === '/pages/order/list/index';
  };

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      initOrderList();
    }
  };

  const refreshList = useCallback(async () => {
    // const refreshList = async () => {
    setRefreshing(true);
    pageNo.current = 1;
    await initOrderList();
    setRefreshing(false);
    // };
  }, [refreshing]);

  // 前端更新订单状态
  const refreshOrderList = async (refreshParams: IRefreshPage) => {
    if (!refreshParams) return;
    const curOrderList = useOrderStore.getState().orderList;
    const { curIndex, btnItem, id } = refreshParams;
    let newOrderList = curOrderList;
    if (curIndex !== 0 && btnItem?.isDelete) {
      // 非全部tab
      let targetIndex = curOrderList.findIndex(item => Number(id) === Number(item.id));
      newOrderList.splice(targetIndex, 1);
      handleSetList([...newOrderList]);
    } else {
      const { res, err } = await request.get<IOrderListItem>('trade-service/v1/tradeOrder/get', {
        id: refreshParams.id,
        isSeller: isPurchaseOrderPage ? 0 : 1,
      });
      if (!err && res) {
        newOrderList = curOrderList.map(item => {
          let newItem = item;
          if (id === item.id) {
            newItem = {
              ...newItem,
              orderState: res.orderState,
              orderStateName: res.orderStateName,
              tradeOrderRefundDto: res.tradeOrderRefundDto,
              goodsAmount: res.goodsAmount,
              shippingAmount: res.shippingAmount,
              wybAmount: res.wybAmount,
              discountAmount: res.discountAmount,
              amount: res.amount,
            };
          }
          return newItem;
        });
        handleSetList([...newOrderList]);
      }
    }
  };

  return {
    list,
    hasMore,
    pageNo,
    orderNo,
    orderState,
    refreshing,
    isPurchaseOrderPage,
    refreshOrderList,
    initOrderList,
    handleSetList,
    isOrderListPage,
    onScrollToLower,
    refreshList,
  };
};
