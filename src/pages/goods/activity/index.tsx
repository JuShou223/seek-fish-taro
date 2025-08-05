import ActivityGoodsList from '@/pages/goods/activity/components/ActivityGoodsList';
import { View } from '@tarojs/components';
import SFLayout from '@/layouts';
import { useRouter } from '@tarojs/taro';
import SearchFilter from '@/pages/goods/search/filter';
import React, { useState } from 'react';
import { isWeapp } from '@/utils/platform';

export default function GoodsList() {
  const router = useRouter();
  const { title = '商品列表', ids = [] } = router.params;
  const spuIdList = ids ? ids?.split(',') : '';

  const [sortType, setSortType] = useState(0);
  const [brandId, setBrandId] = useState(0);
  const [marketPriceStart, setMarketPriceStart] = useState('');
  const [marketPriceEnd, setMarketPriceEnd] = useState('');

  // 价格排序变化
  const handleSortChange = (type: number) => {
    setSortType(type);
  };

  // 品牌筛选
  const handleBrandChange = (brandInfo: any) => {
    console.log('brandInfo', brandInfo);
    setBrandId(brandInfo ? brandInfo.id : null);
  };

  // 更多筛选
  const handleMoreChange = (moreInfo: any) => {
    setBrandId(moreInfo.brandId ? moreInfo.brandId : null);
    setMarketPriceStart(moreInfo.marketPriceStart);
    setMarketPriceEnd(moreInfo.marketPriceEnd);
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        showLeftIcon: true,
        leftIcon: 'back',
        title,
      }}
    >
      <View className="mb-10 flex">
        <SearchFilter
          onSortChange={handleSortChange}
          onBrandChange={handleBrandChange}
          onChangeMore={handleMoreChange}
        />
      </View>
      <ActivityGoodsList
        spuIdList={spuIdList}
        sortType={sortType}
        brandId={brandId}
        marketPriceStart={marketPriceStart}
        marketPriceEnd={marketPriceEnd}
        topHeight={18 + (isWeapp ? 40 : 0)}
      />
    </SFLayout>
  );
}
