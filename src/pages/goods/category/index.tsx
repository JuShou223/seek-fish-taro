import Taro from '@tarojs/taro';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import { useBottomTabBarHook } from '@/components/base/BottomTabBar/hook';

import BrandTab from '@/pages/goods/category/components/BrandTab/BrandTab';

import SFLayout from '@/layouts';
import { useAppStore } from '@/store/app';
import request from '@/utils/request';

import type { IBrand, IBrandListItem, IBrandResponse, ICategoryTree } from './types';
import { hoverOpacity } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';
import classNames from 'classnames';
import { isWeapp } from '@/utils/platform';

export default function Category() {
  const [list, setList] = React.useState<ICategoryTree[]>([]);
  const { containerHeight } = useAppStore(state => ({
    containerHeight: state.getContainerHeight(),
  }));
  const [current, setCurrent] = React.useState(999);
  const [hotBrandList, setHotBrandList] = React.useState<IBrand[]>([]);
  const [groupBrandList, setGroupBrandList] = React.useState<IBrandListItem[]>([]);

  useBottomTabBarHook();

  const brandData = useRef<IBrandResponse>({
    hotBrandList: [],
    groupBrandList: [],
  });

  const brandListHeight = useMemo(() => {
    return containerHeight - 19 - 22 - 20 - 178 - 10 - 22 - 17;
  }, [containerHeight]);

  // const currentCategoryTree = useMemo(() => list[current], [current]);

  const initCategoryList = async () => {
    const { err, res } = await request.get<ICategoryTree[]>('goods-service/category/tree');
    if (res) {
      console.log('🚀 ~ initData ~ res:', res);
      setList(res);
    }
  };

  const initBrandList = async () => {
    const { err, res } = await request.get<IBrandResponse>(
      'goods-service/goodsBrand/queryAllBrandList',
    );
    if (res) {
      console.log('🚀 ~ initBrandList ~ res groupBrandList:', res.groupBrandList);
      brandData.current = res;
      // 当前是品牌
      setHotBrandList(res.hotBrandList || []);
      setGroupBrandList(res.groupBrandList || []);
    }
  };


  const initData = async () => {
    Taro.showLoading();

    await initBrandList();
    await initCategoryList();

    Taro.hideLoading();
  };

  useEffect(() => {
    // 加载数据
    initData();
  }, []);

  const onCategoryChange = (index: number, item: ICategoryTree) => {
    // 设置左侧选中
    setCurrent(index);
    // 设置热门品牌
    setHotBrandList(item.productBrandList || []);
  };

  const topSearch = () => {
    return (
      <View
        className={classNames(
          'flex flex-row items-center mx-16 h-40 bg-F6F6F6 rounded-12 border-E8E8E8 px-9',
          isWeapp ? 'w-255' : 'w-340',
        )}
        style={{ marginLeft: '-10px' }}
        {...hoverOpacity}
        onClick={() => {
          navigateTo({ url: '/pages/goods/search/index' });
        }}
      >
        <SvgImage name="svg_search_gray" className="w-20 h-20" />
        <Text className="ml-10 text-9CA3AF">搜索奢侈品</Text>
      </View>
    );
  };

  return (
    <SFLayout showBottomTabBar showNavigation navigationOptions={{ children: topSearch() }}>
      <View className="flex w-screen" style={{ height: containerHeight }}>
        <BrandTab list={list} groupBrandList={groupBrandList} listHeight={brandListHeight} />
      </View>
    </SFLayout>
  );
}
