/*
 * @Author: bruce
 * @Date: 2024-09-19 22:29:44
 * @FilePath: /seek-fish-taro/src/components/SFListView/index.tsx
 * @Description:
 */
import SFEmpty from '@/components/SFEmpty';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useAppStore } from '@/store';
import { IGlobalComponent } from '@/types/global';
import { ScrollView, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { ReactNode, useMemo } from 'react';

export interface ListRenderItemInfo<ItemT> {
  item: ItemT;
  index: number;
}
export type ListRenderItem<ItemT> = (info: ListRenderItemInfo<ItemT>) => React.ReactElement | null;

export interface ISFListView<T> extends IGlobalComponent {
  list: T[];
  topHeight?: number;
  bottomHeight?: number;
  emptyImage?: any;
  emptyText?: string;
  numColumns?: number; // 多列布局
  onRefresh?: () => void; // 下拉刷新回调, 设置后启用下拉刷新, 需要同时设置 refreshing
  refreshing?: boolean; // 下拉刷新中
  hasMore?: boolean;
  renderItem: ListRenderItem<T>;
  onEndReached?: () => void; // 下拉加载更多
  loaded?: boolean; // 是否已经加载过数据
  emptyProps?: any;
}
function SFListView<T>({
  list,
  topHeight = 0,
  bottomHeight = 0,
  emptyImage,
  emptyText,
  onRefresh,
  onEndReached,
  numColumns = 1,
  refreshing = false,
  renderItem,
  className,
  hasMore = false,
  style = {},
  loaded = false,
  emptyProps = {},
}: ISFListView<T>): ReactNode {
  const { containerHeight: height } = useScrollViewHook({ topHeight, bottomHeight });

  const renderItemMap = (item, index) => renderItem({ item, index });

  const renderMultiColumn = () => {
    return (
      <View className="flex flex-row justify-between">
        <View>{list.filter((_, idx) => !(idx % 2)).map(renderItemMap)}</View>
        <View>{list.filter((_, idx) => idx % 2).map(renderItemMap)}</View>
      </View>
    );
  };

  return (
    <ScrollView
      className={classNames('box-border w-full', className)}
      style={{ height }}
      scrollY
      refresherEnabled={!!onRefresh}
      refresherTriggered={refreshing}
      onRefresherRefresh={onRefresh}
      enhanced
      showScrollbar={false}
      onScrollToLower={onEndReached}
    >
      {list.length === 0
        ? loaded && <SFEmpty image={emptyImage} text={emptyText} {...emptyProps} />
        : numColumns === 1
          ? list.map(renderItemMap)
          : renderMultiColumn()}
    </ScrollView>
  );
}

export default React.memo(SFListView);
