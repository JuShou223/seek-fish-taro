import React, { useEffect, useState } from 'react';
import { View, Swiper, SwiperItem } from '@tarojs/components';
import SFTabs from '@/components/SFTabs';

import BrandList from '../BrandList';
import { isWeapp } from '@/utils/platform';

export default function TabChange({ list, groupBrandList, listHeight }) {
  const [index, setIndex] = useState(0);
  const [routes, setRoutes] = useState([{ key: 'first', title: '类目' }]);
  const [tabs, setTabs] = useState([]);
  const [currentTab, setCurrentTab] = useState(0);

  const handleTabChange = index => {
    setCurrentTab(index);
    setIndex(index);
  };

  useEffect(() => {
    setRoutes([
      { key: '999', title: '品牌', child: groupBrandList, listHeight },
      ...list.map(item => ({
        key: item.id,
        title: item.categoryName,
        child: item.child,
      })),
    ]);
    setTabs(['品牌', ...list.map(item => item.categoryName)]);
  }, [list]);

  return (
    <View
      className="w-full flex flex-col"
      style={{
        overflow: 'hidden',
        height: isWeapp ? 'calc(100% - 176rpx)' : 'calc(100% - 240rpx)',
      }}
    >
      {tabs.length > 1 && (
        <SFTabs
          fontSizeClass="text-16"
          activeColorClass="text-1E40AF"
          activeColorBgClass="bg-1E40AF"
          activeLineWidthClass="w-12"
          tabs={tabs}
          current={currentTab}
          onCurrentChange={handleTabChange}
        />
      )}

      <View
        className="rounded-8"
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          backgroundColor: '#F9FAFB',
          overflow: 'hidden',
        }}
      >
        {/*<Swiper*/}
        {/*  className="w-full"*/}
        {/*  current={index}*/}
        {/*  onChange={e => setIndex(e.detail.current)}*/}
        {/*  onAnimationFinish={e => onTransition(e)}*/}
        {/*  indicatorColor="#9CA3AF"*/}
        {/*  indicatorActiveColor="#1E40AF"*/}
        {/*  style={{ height: '100%' }}*/}
        {/*>*/}
        {/*  {routes.map(route => (*/}
        {/*    <SwiperItem key={route.key} style={{ height: '100%' }}>*/}
        {/*      <BrandList route={route} />*/}
        {/*    </SwiperItem>*/}
        {/*  ))}*/}
        {/*</Swiper>*/}
        <BrandList route={routes[currentTab]} />
      </View>
      {/*<View style={{ height: '202rpx', background: '#efefef' }}></View>*/}
    </View>
  );
}
