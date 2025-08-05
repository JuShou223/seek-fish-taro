import { useEventBus } from '@/libs/eventBus';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { useUserStore } from '@/store';
import { IListResponse } from '@/types/global';
import request from '@/utils/request';
import Taro, { useDidHide, useDidShow } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const useXianyuHook = () => {
  const [list, setList] = useState<ISaleGoodsItem[]>([]);
  const pageNo = useRef(1);
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [currentTab, setCurrentTab] = useState<0 | 1>(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [goodsCount, setGoodsCount] = useState<Record<string, number | string>>({
    '0': 0,
    '1': 0,
  });

  const pageHided = useRef(false);

  useEventBus('refresh-library-page', () => {
    onRefresh();
  });

  // 下拉底部加载更多
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const loadGoodsCount = async () => {
    const { err, res } = await request.get<any>('goods-service/goodsSpu/getXianYuGoodsCount');
    console.log('🚀 ~ loadGoodsCount ~ res:', res);
    if (!err && res) {
      setGoodsCount({ 0: res?.[0].count || 0, 1: res?.[1].count || 0 });
    }
  };

  const loadData = async () => {
    setLoaded(false);

    const body: Record<string, any> = {
      pageNo: pageNo.current,
      limit: 10,
      goodsChannel: 1,
    };
    if (keyword) {
      body.keyword = keyword;
    }
    // body.goodsType = 0;
    // body.state = currentTab === 0 ? 1 : 2;
    body.publishState = currentTab === 0 ? 1 : 0;

    // if (categoryId) {
    //   body.categoryId = categoryId;
    // }
    // if (brandId) {
    //   body.brandId = brandId;
    // }
    // if (state) {
    //   body.state = state;
    // }
    const { err, res } = await request.post<IListResponse<ISaleGoodsItem>>(
      'goods-service/goodsSpu/pageSalesSpuList',
      body,
    );
    if (res) {
      const { totalPage, size, current, total: _total, records = [] } = res;
      setTotal(_total);
      if (current === 1) {
        // 首次 清空
        setList(records);
      } else {
        setList([...list, ...records]);
      }
    }
    setLoaded(true);
    // Taro.hideLoading();
  };

  useEffect(() => {
    pageNo.current = 1;
    onRefresh();
  }, [keyword, currentTab]);

  useDidShow(() => {
    if (pageHided.current) {
      pageHided.current = false;
      onRefresh();
    }
  });

  useDidHide(() => {
    pageHided.current = true;
  });

  const handleTabChange = useCallback(
    (index: 0 | 1) => {
      if (index === currentTab) {
        return;
      }
      // 清空列表
      setList([]);
      setCurrentTab(index);
    },
    [currentTab],
  );

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      loadData();
    }
  };

  const handleSearch = (value: string) => {
    setKeyword(value);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setList([]);
    pageNo.current = 1;
    await loadData();
    setRefreshing(false);
    loadGoodsCount();
  };

  return {
    list,
    currentTab,
    onScrollToLower,
    handleTabChange,
    handleSearch,
    onRefresh,
    refreshing,
    loaded,
    goodsCount,
  };
};
