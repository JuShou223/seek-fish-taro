import { useEventBus } from '@/libs/eventBus';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { useUserStore } from '@/store';
import { IListResponse } from '@/types/global';
import request from '@/utils/request';
import Taro, { useDidHide, useDidShow } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface ICheckedSaleGoodsItem extends ISaleGoodsItem {
  checked: boolean;
}

export const usePrintHook = () => {
  const [list, setList] = useState<ICheckedSaleGoodsItem[]>([]);
  const pageNo = useRef(1);
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [currentTab, setCurrentTab] = useState<0 | 1 | 2>(1);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const filterOption = useRef<any>(null);

  const pageHided = useRef(false);

  // 下拉底部加载更多
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const loadData = async () => {
    setLoaded(false);

    let body: Record<string, any> = {
      pageNo: pageNo.current,
      limit: 10,
      // goodsChannel: 0,
      goodsType: 1,
    };
    console.log('filterOption?.current', filterOption?.current);
    if (filterOption?.current) {
      body = { ...body, ...filterOption.current };
    }
    if (keyword) {
      body.keyword = keyword;
    }
    body.goodsType = currentTab;

    const { err, res } = await request.post<IListResponse<ICheckedSaleGoodsItem>>(
      'goods-service/goodsSpu/filterConsignmentGoods',
      body,
    );
    if (res) {
      const { totalPage, size, current, total: _total, records = [] } = res;
      setTotal(_total);
      records.forEach(item => {
        item['checked'] = false;
      });
      if (pageNo.current === 1) {
        // 首次 清空
        setList(records);
      } else {
        setList([...list, ...records]);
      }
    }
    setLoaded(true);
    // Taro.hideLoading();
  };

  const onChangeGoodsItem = (goodsItem: ICheckedSaleGoodsItem, index: number) => {
    list[index].checked = !goodsItem.checked;
    setList([...list]);
  };

  const showBottomBtn = useMemo(() => {
    return list.some(item => item.checked);
  }, [list]);

  useEffect(() => {
    pageNo.current = 1;
    onRefresh();
  }, []);

  // useDidShow(() => {
  //   if (pageHided.current) {
  //     pageHided.current = false;
  //     onRefresh();
  //   }
  // });

  // useDidHide(() => {
  //   pageHided.current = true;
  // });

  const onScrollToLower = () => {
    console.log('hasMore', hasMore);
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
  };

  const allChecked = useMemo(() => {
    return list.every(item => item.checked);
  }, [list]);

  const onCheckedAll = useCallback(() => {
    list.forEach(item => {
      item.checked = !allChecked;
    });
    setList([...list]);
  }, [allChecked, list]);

  const checkedTotal = useMemo(() => {
    return list.filter(item => item.checked).length || 0;
  }, [list]);

  const onConfirmFilter = useCallback(data => {
    if (!data) return;
    const { params } = data;
    console.log('params:::', params);
    filterOption.current = params;
    pageNo.current = 1;
    loadData();
  }, []);

  return {
    list,
    currentTab,
    onScrollToLower,
    handleSearch,
    onRefresh,
    onChangeGoodsItem,
    refreshing,
    loaded,
    showBottomBtn,
    allChecked,
    checkedTotal,
    onCheckedAll,
    onConfirmFilter,
  };
};
