import Taro, { useRouter } from '@tarojs/taro';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, Text, Input, Swiper, SwiperItem, ScrollView } from '@tarojs/components';

import SFLayout from '@/layouts';
import SFGoodsList from '@/components/SFGoods/SFGoodsList';
import SFSort from '@/components/SFSort';
import SFShop from '@/components/SFShop';
import classNames from 'classnames';
import SFImage from '@/components/SFImage';
import request from '@/utils/request';

const HEAD_BG = 'https://static.wuyushepin.com/static/img/0825-5IfvsA.jpg';

interface IBrandRes {
  id: number; // id
  brandName: string; // 品牌名称
  brandLogo: number; // 品牌logo
  brandLogoUrl: string; // 品牌logoUrl
  brandNameEn: string; // 品牌英文名称
  spuCount: number; // 商品数量
  categoryId: number; // 类目ID
  revision: number; // 乐观锁
  createdId: number; // 创建人id
  createdTime: string; // 创建时间
  updatedId: number; // 修改人id
  updatedTime: string; // 修改时间
  deleted: number; // 删除标识
}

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

export default function Brand() {
  const router = useRouter();
  const { brandId: _brandId } = router.params;
  const brandId = _brandId ? Number(_brandId) : undefined;
  const [brandData, setBrandData] = useState<IBrandRes>();
  const [sortType, setSortType] = useState(1); // 1 热度 2 最新 3 价格升序 4 价格降序

  const initData = async () => {
    if (brandId) {
      const { err, res } = await request.get<IBrandRes>('goods-service/goodsBrand/get', {
        id: brandId,
      });
      if (res) {
        setBrandData(res);
        console.log('🚀 ~ initData ~ res:', res);
      }
    }
  };

  useEffect(() => {
    initData();
  }, [brandId]);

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

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        showLeftIcon: true,
        leftIcon: 'back',
      }}
    >
      <BrandHeader brand={brandData} />
      <SFSort className="mx-16" list={sortData} onChange={handleSortChange} />
      <SFGoodsList brandId={brandId} topHeight={100 + 36} sortType={sortType} />
    </SFLayout>
  );
}

const BrandHeader: React.FC<{
  brand?: IBrandRes;
}> = React.memo(({ brand }) => {
  return (
    <View
      className={classNames(
        'flex flex-row items-center w-screen h-100 px-16 mx-16 box-border relative shrink-0',
      )}
    >
      <View className="absolute top-0 left-0 right-0 w-343 h-100 z-0">
        <SFImage className="w-full h-100" src={HEAD_BG} mode="aspectFit" cdnHeight={100} />
      </View>
      <View className="absolute top-0 left-0 right-0 w-343 h-100 z-0 bg-00000066" />
      <View className="w-65 h-65 rounded-4 z-10 overflow-hidden border border-solid border-D7D7D7 bg-EFEFEF flex items-center justify-center">
        <SFImage className="w-65" src={brand?.brandLogoUrl} mode="widthFix" />
      </View>
      <View className="ml-9 flex flex-col z-10">
        <View className="text-24 font-semibold text-white">{brand?.brandName}</View>
        <Text className="text-12 text-white mt-7">在售商品 {brand?.spuCount}</Text>
      </View>
    </View>
  );
});
