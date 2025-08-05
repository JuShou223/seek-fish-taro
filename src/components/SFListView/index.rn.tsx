import SFEmpty from '@/components/SFEmpty';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useAppStore } from '@/store';
import { IGlobalComponent } from '@/types/global';
import { bottomSafeArea, pix2px } from '@/utils/screen';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
// import { ScrollView, View } from '@tarojs/components';
import React, { ReactNode, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  FlatListProps,
  ListRenderItem,
  Text,
  View,
} from 'react-native';

export interface ListRenderItemInfo<ItemT> {
  item: ItemT;
  index: number;
}

export interface ISFListView<T> extends IGlobalComponent {
  list: T[];
  topHeight?: number;
  emptyImage?: any;
  emptyText?: string;
  numColumns?: number; // 多列布局

  onRefresh?: () => void; // 下拉刷新回调, 设置后启用下拉刷新, 需要同时设置 refreshing
  refreshing?: boolean; // 下拉刷新中
  hasMore?: boolean;

  renderItem: ListRenderItem<T>;
  onEndReached?: () => void; // 下拉加载更多
  removeClippedSubviews?: boolean; // 对于大列表启用本属性可能可以提高性能。在 android 上此项默认启用。
  style?: any;
  loaded?: boolean; // 是否已经加载过数据
  emptyProps?: any;
}
function SFListView<T>({
  list,
  topHeight = 0,
  emptyImage,
  emptyText,
  onRefresh,
  onEndReached,
  numColumns = 1,
  refreshing = false,
  renderItem,
  ListHeaderComponent,
  className,
  hasMore = false,
  removeClippedSubviews = false,
  style = {},
  loaded = false,
  emptyProps = {},
}: ISFListView<T>): ReactNode {
  const { containerHeight: height } = useScrollViewHook({ topHeight });
  const safeBottom = useMemo(() => pix2px(bottomSafeArea()), []);

  const ListFooterComponent = () => {
    if (list.length > 0) {
      if (hasMore) {
        return (
          <View style={{ padding: 20 }}>
            <ActivityIndicator />
          </View>
        );
      } else {
        return (
          <View style={{ padding: 5, paddingBottom: safeBottom + 10, marginTop: 12 }}>
            <Text style={{ fontSize: 14, color: '#61676F', lineHeight: 16, textAlign: 'center' }}>
              {list.length > 8 ? '到底了' : ''}
            </Text>
          </View>
        );
      }
    }
    console.log('🚀 ~ ListFooterComponent ~ hasMore:', hasMore);
    return null;
  };

  const props: Partial<FlatListProps<T>> = {};

  if (onRefresh) {
    props.onRefresh = onRefresh;
  }
  if (onEndReached) {
    props.onEndReached = onEndReached;
    props.ListFooterComponent = ListFooterComponent;
  }

  return (
    <FlatList
      style={{ ...style, height }}
      horizontal={false}
      data={list}
      renderItem={renderItem}
      ListEmptyComponent={
        loaded ? <SFEmpty image={emptyImage} text={emptyText} {...emptyProps} /> : undefined
      }
      ListHeaderComponent={ListHeaderComponent}
      refreshing={refreshing}
      numColumns={numColumns}
      onEndReachedThreshold={0.0000001}
      removeClippedSubviews={removeClippedSubviews}
      {...props}
    />
  );
}

export default React.memo(SFListView);
