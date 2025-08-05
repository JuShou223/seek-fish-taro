/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/sale/useSalePopupHook.ts
 * @Description: 选择商品弹窗逻辑
 */

import { useEventBus } from '@/libs/eventBus';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { useUserStore } from '@/store';
import { IListResponse } from '@/types/global';
import request from '@/utils/request';
import Taro, { useDidHide, useDidShow } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const useSalePopupHook = (show: boolean) => {
  const [popupList, setPopupList] = useState<ISaleGoodsItem[]>([]);
  const pageNo = useRef(1);
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [currentTab, setCurrentTab] = useState<0 | 1 | 2>(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [goodsCount, setGoodsCount] = useState<Record<string, number | string>>({
    '0': 0,
    '1': 0,
    '2': 0,
  });

  const TABS = [
    { title: '自有商品', count: 99, code: 0 },
    { title: '受托商品', count: 10, code: 2 },
  ];

  const tabList = useMemo(() => {
    return TABS.map((tab, index) => ({
      title: tab.title,
      code: tab.code,
      count: !goodsCount[index] ? '0' : goodsCount[index],
    }));
  }, [goodsCount]);

  // 下拉底部加载更多
  const hasMore = useMemo(() => popupList.length < total, [popupList, total]);

  const loadData = async () => {
    setLoaded(false);
    const body: Record<string, any> = {
      pageNo: pageNo.current,
      limit: 10,
      isShowWy: false,
      // goodsChannel: 2,
    };
    if (keyword) {
      body.keyword = keyword;
    }
    body.goodsType = TABS[currentTab].code;
    const { err, res } = await request.post<IListResponse<ISaleGoodsItem>>(
      'goods-service/goodsSpu/pageSalesSpuList',
      body,
    );
    if (res) {
      const { totalPage, size, current, total: _total, records = [] } = res;
      setTotal(_total);
      if (current === 1) {
        // 首次 清空
        setPopupList(records);
      } else {
        setPopupList([...popupList, ...records]);
      }
    }
    setLoaded(true);
  };

  const loadGoodsCount = async () => {
    const { err, res } = await request.post<any>(
      'goods-service/goodsSpu/pageSpuListByTypeWithCount?isShowWy=false',
    );
    if (!err && res) {
      const { own, consignment, entrusted } = res;
      setGoodsCount({ 0: own, 1: entrusted, 2: consignment });
    }
  };

  useEffect(() => {
    if (show) {
      onRefresh();
    }
  }, [keyword, currentTab, show]);

  const handlePopupTabChange: any = useCallback(
    (index: 0 | 1 | 2) => {
      if (index === currentTab) {
        return;
      }
      setCurrentTab(index);
    },
    [currentTab],
  );

  const onPopupScrollToLower: any = () => {
    if (hasMore) {
      pageNo.current += 1;
      loadData();
    }
  };

  const handlePopupSearch: any = (value: string) => {
    setKeyword(value);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setLoaded(false);
    setPopupList([]);
    pageNo.current = 1;
    await loadData();
    setLoaded(true);
    setRefreshing(false);
    loadGoodsCount();
  };

  return {
    TABS,
    popupList,
    currentTab,
    onPopupScrollToLower,
    handlePopupTabChange,
    handlePopupSearch,
    onRefresh,
    refreshing,
    loaded,
    goodsCount,
    tabList,
  };
};
