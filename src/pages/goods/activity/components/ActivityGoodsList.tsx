import React, { useCallback } from 'react';
import classNames from 'classnames';
import SFGoodsItem from '@/components/SFGoods/SFGoodsItem';
import { useActivityGoodsListHook, type IGoodsItem } from '@/hooks/useActivityGoodsList';
import { IGlobalComponent } from '@/types/global';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';
import { View } from '@tarojs/components';

interface ISFGoodsListProps extends IGlobalComponent {
  // goodsList?: IGoodsItem[];
  spuIdList?: string;
  categoryId?: number; // 分类ID
  keyword?: string; // 搜索关键字
  topHeight?: number;
  brandId?: number;
  storeId?: number;
  sortType?: number;
}

const ActivityGoodsList: React.FC<ISFGoodsListProps> = ({
  spuIdList = '',
  categoryId = 0,
  brandId = 0,
  keyword = '',
  className,
  topHeight = 0,
  sortType = 0,
  storeId = 0,
  style = {},
  marketPriceStart = '',
  marketPriceEnd = '',
}) => {
  const { list, onScrollToLower, refreshList, hasMore, refreshing, loaded } =
    useActivityGoodsListHook({ spuIdList, brandId, marketPriceStart, marketPriceEnd, sortType });

  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<IGoodsItem>) => {
    return (
      <SFGoodsItem
        key={item.id}
        goods={item}
        className={classNames('mb-12', { 'mr-15': index % 2 === 0 })}
      />
    );
  }, []);

  return (
    <SFListView
      className={classNames('box-border px-16 w-full', className)}
      style={style}
      topHeight={topHeight}
      list={list}
      renderItem={renderItem}
      numColumns={2}
      onRefresh={refreshList}
      refreshing={refreshing}
      onEndReached={onScrollToLower}
      hasMore={hasMore}
      loaded={loaded}
    />
  );
};

export default ActivityGoodsList;
