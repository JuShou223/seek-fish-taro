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
  publishState: number; // 闲鱼是否发布 1：发布，2：下架，3：违约下架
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

const PAGE_TABS = ['在售中', '待上架', '违规下架'];

export const useSaleHook = ({ categoryId, brandId }: IHookParams) => {
  const pageNo = useRef(1);
  const [state, setState] = useState<1 | 2 | 3>(1); // 1 上架 2下架 3违规下架:
  const [total, setTotal] = useState(0);
  const [list, setList] = useState<ISaleGoodsItem[]>([]);
  const [popupList, setPopupList] = useState<ISaleGoodsItem[]>([]);
  const [keyword, setKeyword] = useState('');
  const token = useUserStore(_state => _state.accessToken);
  const accountStore = useAccountStore();
  const [goodsCount, setGoodsCount] = useState<Record<string, number | string>>({
    '0': 0,
    '1': 0,
    '2': 0,
  });

  const currentOptions = useMemo(() => optionsMap[state], [state]);

  // 下拉底部加载更多
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const pageTabList = useMemo(() => {
    return PAGE_TABS.map((tab, index) => ({
      title: tab,
      count: goodsCount[index],
      value: index + 1,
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
    if (categoryId) {
      body.categoryId = categoryId;
    }
    if (brandId) {
      body.brandId = brandId;
    }
    if (state) {
      body.state = state;
    }
    const { err, res } = await request.post<IListResponse<ISaleGoodsItem>>(
      'goods-service/goodsSpu/pageSalesSpuList',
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
    const { err, res } = await request.get<any>('goods-service/goodsSpu/countStoreSpu');
    if (!err && res) {
      const { onSale, waitSale, illegal } = res;
      setGoodsCount({ 0: onSale, 1: waitSale, 2: illegal });
    }
  };

  useEffect(() => {
    pageNo.current = 1;
    // 未登录不调接口
    if (useUserStore.getState().isRegisterSuccess()) {
      // loadData();
      onRefresh();
    }
  }, [state, keyword, token]);

  const onRefresh = async (showLoading = true) => {
    loadGoodsCount();
    loadData(showLoading);
  };

  useEventBus('refresh-sell-page', () => {
    pageNo.current = 1;
    onRefresh(false);
  });

  useEventBus('user-login', isLogin => {
    if (!isLogin) {
      setList([]);
      setGoodsCount({ 0: 0, 1: 0, 2: 0 });
      useAccountStore.getState().reset();
    }
  });

  const onScrollToLower = (e: any) => {
    console.log('🚀 ~ e:', e);
    if (hasMore) {
      pageNo.current += 1;
      loadData();
    }
  };

  const handleTabChange = useCallback((index: number) => {
    // 清空列表
    setList([]);
    setState((index + 1) as any);
  }, []);

  const handleSearch = useCallback((value: string) => {
    setKeyword(value);
  }, []);

  useDidShow(() => {
    useAccountStore.getState().loadAccountInfo();
  });

  const handleCreateGoods = () => {
    accountStore.checkAccountAndDoAction(valid => {
      if (valid) {
        navigateTo({ url: '/pages/goods/create/index' });
      }
    });
  };

  return {
    list,
    onScrollToLower,
    state,
    handleTabChange,
    currentOptions,
    pageTabList,
    handleSearch,
    handleCreateGoods,
  };
};
