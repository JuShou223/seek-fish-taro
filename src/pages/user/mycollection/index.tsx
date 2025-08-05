/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/mycollection/index.tsx
 * @Description:
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import SFLayout from '@/layouts';
import { navigateTo } from '@/utils/router';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import request from '@/utils/request';
import SFSwipeAction from '@/components/SFSwipeAction';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFTextOverflow from '@/components/SFTextOverflow';
import SFListView from '@/components/SFListView';
import SFImage from '@/components/SFImage';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';

const limit = 10;

const deleteShelfOptions = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];

export default function CleanRecords() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const hasMore = useMemo(() => list.length < total, [list, total]);
  const pageNo = useRef(1);
  const initVal = useRef(-1);

  const { containerHeight } = useScrollViewHook();

  const onGetList = async () => {
    const body: Record<string, number | string> = {
      pageNo: pageNo.current,
      limit,
    };
    const { res, err } = await request.post('goods-service/favoriteSpu/favoriteSpuList', {
      ...body,
    });
    if (!err) {
      const { totalPage, size, current, total: _total, records = [] } = res;
      setTotal(_total);
      if (pageNo.current === 1) {
        initVal.current = records.length > 0 ? 1 : 0;
        setList([...records]);
      } else {
        setList([...list, ...records]);
      }
    }
  };

  const refreshList = useCallback(async () => {
    setRefreshing(true);
    pageNo.current = 1;
    await onGetList();
    setRefreshing(false);
    // };
  }, [refreshing]);

  const handleDelete = async item => {
    const { res, err } = await request.post('goods-service/favoriteSpu/favorite', {
      spuId: item.id,
      status: 2,
    });
    if (!err) {
      const index = list.findIndex(listItem => listItem.id === item.id);
      console.log('当前 index:::', index);
      list.splice(index, 1);
      if (list.length === 0) {
        initVal.current = 0;
      }
      setList([...list]);
      Taro.showToast({
        title: '删除成功',
        icon: 'none',
      });
    }
  };

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      onGetList();
    }
  };

  const topHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 34;
    return bottomHeight;
  }, []);

  const scrollViewMaxHeight = useMemo(() => {
    return containerHeight;
  }, [containerHeight]);

  const gotoDetail = (e: any, item) => {
    e.stopPropagation?.();
    navigateTo({
      url: `/pages/goods/detail/index?id=${item.id}`,
    });
  };

  const renderItem = ({ item }) => {
    return (
      <SFSwipeAction
        key={item.id}
        options={deleteShelfOptions}
        onClick={(_item, index) => handleDelete(item)}
      >
        <View
          className="box-border flex flex-row w-full py-6 bg-white h-100 shrink-0 border-b-1px tap-white"
          onClick={e => gotoDetail(e, item)}
        >
          <SFImage
            key={item.id}
            src={item.spuImageUrl}
            className="w-80 h-80"
            cdnWidth={80}
            mode="aspectFill"
          />
          <View className="flex flex-col justify-between ml-8 w-240 h-80">
            <View>
              <SFTextOverflow
                content={`${item.brandEnName}`}
                line={1}
                className="w-220 text-2C2A2D text-14"
                style={{ width: 220, color: '#2C2A2D', fontSize: 14 }}
              />
              <SFTextOverflow
                content={`${item.brandName} ${item.goodsName}`}
                line={2}
                className="w-220 text-2C2A2D text-10"
                style={{ width: 240, color: '#2C2A2D', fontSize: 10 }}
              />
            </View>

            <View className="flex flex-row items-center w-full">
              <Text className="mr-4">¥</Text>
              <Text>{item.pubPrice}</Text>
            </View>
          </View>
        </View>
      </SFSwipeAction>
    );
  };

  Taro.useDidShow(() => {
    pageNo.current = 1;
    onGetList();
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '我的收藏',
        showLeftIcon: true,
        showBorderBottom: true,
        leftIcon: 'back',
      }}
    >
      <View className="w-full h-full">
        <View className="" style={{ height: scrollViewMaxHeight }}>
          {initVal.current === 1 && list.length > 0 && (
            <SFListView
              className={classNames('h-full px-16 pt-8')}
              topHeight={topHeight}
              list={list}
              renderItem={renderItem}
              numColumns={1}
              onRefresh={refreshList}
              refreshing={refreshing}
              onEndReached={onScrollToLower}
              hasMore={hasMore}
            />
          )}
          {initVal.current === 0 && list.length === 0 && (
            <View
              className="flex flex-row items-center justify-center w-full"
              style={{ height: scrollViewMaxHeight }}
            >
              <View className="flex flex-col items-center justify-center">
                <SvgImage name="svg_empty-collection" className="w-72 h-72" />
                <Text className="font-medium text-black text-18">暂无收藏</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </SFLayout>
  );
}
