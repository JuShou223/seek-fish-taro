/*
 * @Author: bruce
 * @Date: 2024-09-07 20:29:51
 * @FilePath: /seek-fish-taro/src/pages/goods/shop/index.tsx
 * @Description:
 */
import Taro, { useRouter } from '@tarojs/taro';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Image, Text, Input, Swiper, SwiperItem, ScrollView } from '@tarojs/components';

import SFLayout from '@/layouts';
import SFGoodsList from '@/components/SFGoods/SFGoodsList';
import SFSort from '@/components/SFSort';
import SFShop from '@/components/SFShop';
import { IShopInfo } from '@/types/goods';
import request from '@/utils/request';

const sortData = [
  {
    title: '综合',
    showSort: false,
    sortType: [1],
  },
  {
    title: '新品',
    showSort: false,
    sortType: [2],
  },
  {
    title: '价格',
    showSort: true,
    sortType: [3, 4],
  },
];

export default function Shop() {
  const router = useRouter();
  console.log('🚀 ~ Shop ~ router:', router.params);
  const { id: _id } = router.params;
  const storeId = Number(_id);
  const [shop, setShop] = useState<IShopInfo>();
  const [sortType, setSortType] = useState(1); // 1 热度 2 最新 3 价格升序 4 价格降序

  const initData = async () => {
    // Taro.showLoading();
    // 获取店铺信息
    const { err, res } = await request.post<{
      id: number;
      count: number;
      logoUrl: string;
      name: string;
      wyStrictFlag: 'Y' | 'N';
    }>('goods-service/goodsSpu/countSpu', {
      type: 2,
      id: storeId,
    });
    if (res) {
      const { count, logoUrl, name } = res;
      setShop({
        storeId,
        storeName: name,
        storeLogo: logoUrl,
        saleQuantity: count,
        userId: '',
        wyStrictFlag: res.wyStrictFlag as 'Y' | 'N',
      });
    }
    // Taro.hideLoading();
  };

  useEffect(() => {
    initData();
  }, []);

  const handleSortChange = useCallback((index: number, direction: 'up' | 'down' | 'none') => {
    const data = sortData[index];
    let _sortType = 0;
    if (direction === 'up') {
      _sortType = data.sortType[0];
    } else if (direction === 'down') {
      _sortType = data.sortType[1];
    } else {
      _sortType = data.sortType[0];
    }
    setSortType(_sortType);
  }, []);

  const renderHeader = () => {
    return <SFShop type="big" shop={shop} className="px-16" />;
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        showLeftIcon: true,
        leftIcon: 'back',
      }}
    >
      {renderHeader()}
      <SFSort className="mx-16" list={sortData} onChange={handleSortChange} />
      <SFGoodsList storeId={storeId} sortType={sortType} topHeight={100 + 36} />
    </SFLayout>
  );
}
