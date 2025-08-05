/*
 * @Author: bruce
 * @Date: 2024-12-29 16:57:44
 * @FilePath: /seek-fish-taro/src/pages/im/hooks/useGoods.ts
 * @Description:
 */

import { sendMessage } from '@/libs/openim';
import { useMessageStore } from '@/store/message';
import { isRN } from '@/utils/platform';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { IGoodsDetail } from '@/pages/goods/detail/hook';
import { useUserStore } from '@/store';

const limit = 10;

const sortData: {
  title: string;
  showSort: boolean;
  value: number;
}[] = [
  {
    title: '本店商品',
    showSort: false,
    value: 1,
  },
  {
    title: '购物车',
    showSort: false,
    value: 2,
  },
  {
    title: '收藏夹',
    showSort: false,
    value: 3,
  },
  {
    title: '已购买',
    showSort: false,
    value: 4,
  },
];

export function useGoods() {
  const [goodsList, setGoodsList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [curIndex, setCurIndex] = useState(0);
  const [panelType, setPanelType] = useState<any>('gooodsMsg');
  const [detail, setDetail] = useState<any>(null);
  const [goodsId, setGoodsId] = useState<string>('');
  const [goodsCardShow, setGoodsCardShow] = useState(false);
  const [goodsListShow, setGoodsListShow] = useState(false);
  const [goodsInfo, setGoodsInfo] = useState<any>([]);
  const [useWy, setUseWy] = useState(false);

  const hasMore = useMemo(() => goodsList.length < total, [goodsList, total]);
  const pageNo = useRef(1);
  const userStore = useUserStore();

  const { params }: any = Taro.useRouter();

  const updateOneMessage = useMessageStore(state => state.updateOneMessage);

  const onGetGoodsInfo = async id => {
    const { err, res } = await request.get<IGoodsDetail>('goods-service/goodsSpu/getSpuDetail', {
      id,
    });
    if (!err) {
      setGoodsInfo(res);
    }
  };

  const handleTabChange = (index: number, storeInfo) => {
    pageNo.current = 1;
    setGoodsList([]);
    setCurIndex(index);
    onGetFavoriteList(index, storeInfo);
  };

  const transferGoodsList = useCallback(list => {
    if (list?.length === 0) return [];
    return list.map(item => {
      let newSkuList =
        item.skuList?.map(skuItem => {
          return {
            ...skuItem,
            skuImage: skuItem.spuImage,
          };
        }) || [];
      return {
        ...item,
        skuDtoList: newSkuList,
      };
    });
  }, []);

  // 获取收藏夹商品
  const onGetFavoriteList = async (tabIndex, storeInfo) => {
    Taro.showLoading();
    const body: Record<string, number | string> = {
      pageNo: pageNo.current,
      limit,
      tabType: sortData[tabIndex].value,
      targetStoreId: storeInfo.id || '',
    };
    const { res, err } = await request.post('goods-service/goodsSpu/recommendGoods', {
      ...body,
    });
    if (!err) {
      const { total: _total, records = [] } = res;
      setTotal(_total);
      if (pageNo.current === 1) {
        setGoodsList([...transferGoodsList(records)]);
      } else {
        setGoodsList([...goodsList, ...transferGoodsList(records)]);
      }
      if (!goodsListShow) {
        setGoodsListShow(true);
      }
    }
    Taro.hideLoading();
  };

  const onScrollToLower = storeInfo => {
    if (hasMore) {
      pageNo.current += 1;
      onGetFavoriteList(curIndex, storeInfo);
    }
  };

  const selectSku = val => {
    setDetail(val);
    setGoodsListShow(false);
    setTimeout(
      () => {
        setPanelType('goodsMsg');
      },
      isRN ? 700 : 0,
    );
  };

  const hideBuyPanel = useCallback(() => {
    setPanelType('none');
  }, []);

  // 发送商品卡品消息
  const sendGoodsCard = async (info, cb) => {
    const sendMessageRes = await sendMessage({
      recvID: params.receiveId,
      exInfo: {
        data: 'goodsCard',
        extension: JSON.stringify(info),
        description: '',
      },
    });
    console.log('sendGoodsCard sendMessageRes:', sendMessageRes);
    if (sendMessageRes) {
      await updateOneMessage(sendMessageRes, true);
      setGoodsCardShow(false);
      hideBuyPanel();
      cb();
    }
  };

  useEffect(() => {
    if (params.goodsId) {
      setGoodsId(params.goodsId);
      setGoodsCardShow(true);
      onGetGoodsInfo(params.goodsId);
    } else {
      setGoodsCardShow(false);
    }
  }, []);

  return {
    goodsList,
    curIndex,
    goodsListShow,
    detail,
    panelType,
    goodsCardShow,
    goodsId,
    goodsInfo,
    sortData,
    useWy,
    hideBuyPanel,
    selectSku,
    onGetFavoriteList,
    handleTabChange,
    onScrollToLower,
    sendGoodsCard,
    setGoodsListShow,
    setGoodsCardShow,
    setUseWy,
  };
}
