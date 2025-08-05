import { useEventBus } from '@/libs/eventBus';
import { useUserStore } from '@/store';
import { useAccountStore } from '@/store/account';
import { IListResponse } from '@/types/global';
import { IStoreDTO } from '@/types/shop';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import Taro, { useDidShow } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface ISaleGoodsItem {
  id: number; // 记录ID
  brandId: number; // 品牌ID
  brandName: string; // 品牌名称
  brandEnName: string; // 品牌英文名称
  categoryId: number; // 类别ID
  categoryName: string; // 类别名称
  goodsName: string; // 商品名称
  spuImageUrl: string; // 商品图片URL
  state: number; // 状态
  storeDTO: IStoreDTO; // 商店信息
  transportType: number; // 运输类型
  pubPrice: string; // 发布价格
  marketPrice: string; // 市场价格
  favorite: number; // 收藏数量
  approvalDesc?: string; // 违规原因
  goodsChannel?: number; // 商品渠道 0：物鱼， 1：闲鱼， 2：闲鱼和物鱼:
  manageStore?: IStoreDTO; // 管理方店铺信息
  entrusted?: IStoreDTO; // 寄售方店铺信息
  supportWy: number; // 是否支持物鱼宝
  consignmentStore?: IStoreDTO; // 受托方店铺信息
  //  WAIT_SHIP("WAIT_SHIP", "待发货"),
  //  WAIT_RECEIVE("WAIT_RECEIVE", "在途"),
  //  COMPLETED("COMPLETED", "寄售中"),
  //  CANCELED("CANCELED", "已取消"),
  //  FINISH("FINISH", "已完成");
  consignmentStatus: 'WAIT_SHIP' | 'WAIT_RECEIVE' | 'COMPLETED' | 'CANCELED' | 'FINISH' | null;
  isConsignment: boolean; // 是否寄售商品
}

interface IHookParams {
  categoryId?: number;
  brandId?: number;
  keyword?: string;
}

const defaultOptions = [
  { text: '预览', style: { backgroundColor: '#007AFF' } },
  { text: '下架', style: { backgroundColor: '#FFC248' } },
  { text: '删除', style: { backgroundColor: '#FF4848' } },
];

const putOnShelfOptions = [
  { text: '上架', style: { backgroundColor: '#34C759' } },
  { text: '删除', style: { backgroundColor: '#FF4848' } },
];

const violationOptions = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];

const optionsMap = {
  1: defaultOptions,
  2: putOnShelfOptions,
  3: violationOptions,
};

const PAGE_TABS = ['自有商品', '寄售商品', '受托商品'];

export const useStockDetailHook = ({ categoryId, brandId }: IHookParams) => {
  const pageNo = useRef(1);
  const [total, setTotal] = useState(0);
  const [list, setList] = useState<ISaleGoodsItem[]>([]);
  const [currentTab, setCurrentTab] = useState<0 | 1 | 2>(0);
  const [keyword, setKeyword] = useState('');
  const accountStore = useAccountStore();
  const [goodsCount, setGoodsCount] = useState<Record<string, number | string>>({
    '0': 0,
    '1': 0,
    '2': 0,
  });

  // 下拉底部加载更多
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const pageTabList = useMemo(() => {
    return PAGE_TABS.map((tab, index) => ({
      title: tab,
      count: goodsCount[index],
      value: index,
    }));
  }, [goodsCount]);

  const loadData = async (showLoading = true) => {
    if (showLoading) {
      Taro.showLoading();
    }
    const body: Record<string, any> = {
      pageNo: pageNo.current,
      limit: 10,
    };
    if (keyword) {
      body.keyword = keyword;
    }
    body.goodsType = currentTab;
    const { err, res } = await request.post<IListResponse<ISaleGoodsItem>>(
      'goods-service/goodsSpu/stockList',
      body,
    );
    console.log('🚀 ~ loadData ~ res:', res);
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
    if (showLoading) {
      Taro.hideLoading();
    }
  };

  const loadGoodsCount = async () => {
    const { err, res } = await request.post<any>(
      'goods-service/goodsSpu/pageSpuListByTypeWithCount',
    );
    console.log('🚀 ~ loadGoodsCount ~ res:', res);
    if (!err && res) {
      const { own, consignment, entrusted } = res;
      setGoodsCount({ 0: own, 1: consignment, 2: entrusted });
    }
  };

  useEffect(() => {
    pageNo.current = 1;
    // 未登录不调接口
    onRefresh();
  }, [currentTab, keyword]);

  const onRefresh = async (showLoading = true) => {
    loadGoodsCount();
    loadData(showLoading);
  };

  const handleTabChange = useCallback(
    (index: 0 | 1 | 2) => {
      if (index === currentTab) {
        return;
      }
      // 清空列表
      setList([]);
      setCurrentTab(index);
    },
    [currentTab],
  );

  const onScrollToLower = (e: any) => {
    console.log('🚀 ~ e:', e);
    if (hasMore) {
      pageNo.current += 1;
      loadData();
    }
  };

  const handleSearch = useCallback((value: string) => {
    setKeyword(value);
  }, []);

  return {
    list,
    currentTab,
    onScrollToLower,
    handleTabChange,
    pageTabList,
    handleSearch,
  };
};
