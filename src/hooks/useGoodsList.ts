import { useEventBus } from '@/libs/eventBus';
import { useCategoryStore } from '@/store';
import { IListResponse } from '@/types/global';
import { IStoreDTO } from '@/types/shop';
import request from '@/utils/request';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface IGoodsItem {
  brandEnName: string;
  brandId: number;
  brandName: string;
  categoryId: number;
  categoryName: string | null;
  favorite: number;
  goodsName: string;
  id: number;
  marketPrice: string;
  pubPrice: string;
  spuImageUrl: string;
  state: number;
  storeDTO: IStoreDTO;
  transportType: number;
  supportWy: 1 | 0;
}

interface IHookParams {
  categoryId: number;
  brandId: number;
  keyword: string;
  sortType: number; // 1 热度 2 最新 3 价格升序 4 价格降序
  storeId: number;
  marketPriceStart?: number | string;
  marketPriceEnd?: number | string;
}

const limit = 10;

export const useGoodsListHook = ({
  categoryId,
  keyword,
  brandId,
  sortType,
  storeId,
  marketPriceStart,
  marketPriceEnd,
}: IHookParams) => {
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const pageNo = useRef(1);
  const loading = useRef(false);
  const [total, setTotal] = useState(0);

  const [list, setList] = useState<IGoodsItem[]>([]);
  // 下拉底部加载更多
  const hasMore = useMemo(() => list.length < total, [list, total]);

  useEventBus('user-login', ({ isLogin }) => {
    refreshList();
  });

  useEventBus('network-change', ({ isConnected }) => {
    // 有网络链接 刷新数据
    if (isConnected) {
      refreshList();
    }
  });

  useEffect(() => {
    if (categoryId || keyword || brandId || storeId) {
      // 加载商品
      // 下拉刷新
      refreshList();
    }
  }, [categoryId, keyword, brandId, sortType, storeId, marketPriceStart, marketPriceEnd]);

  const initGoodsList = async () => {
    loading.current = true;
    const body: Record<string, any> = {
      pageNo: pageNo.current,
      limit,
    };
    if (keyword) {
      body.keyword = keyword;
    }
    if (categoryId) {
      body.categoryId = categoryId;
    }
    if (brandId) {
      body.brandId = brandId;
    }
    if (sortType) {
      body.sortType = sortType;
    }
    if (storeId) {
      body.storeId = storeId;
    }
    if (marketPriceStart) {
      body.marketPriceStart = marketPriceStart;
    }
    if (marketPriceEnd) {
      body.marketPriceEnd = marketPriceEnd;
    }
    console.log('🚀 ~ initGoodsList ~ body:', body);
    const { err, res } = await request.post<IListResponse<IGoodsItem>>(
      'goods-service/goodsSpu/pageSpuList',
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
      setLoaded(true);
    }
    loading.current = false;
  };

  const refreshList = useCallback(async () => {
    // const refreshList = async () => {
    setRefreshing(true);
    pageNo.current = 1;
    await initGoodsList();
    setRefreshing(false);
    // };
  }, [categoryId, keyword, brandId, sortType, refreshing]);

  const onScrollToLower = () => {
    if (!loading.current && hasMore) {
      pageNo.current += 1;
      initGoodsList();
    }
  };

  useEventBus('goods-favorite', payload => {
    const { spuId, favorite } = payload;
    const newList = list.map(item => {
      if (item.id === spuId) {
        return {
          ...item,
          favorite,
        };
      }
      return item;
    });
    setList(newList);
  });

  return { list, onScrollToLower, refreshList, hasMore, refreshing, loaded };
};
