import { useMemo, useRef, useState } from 'react';
import { View, Image, Text, ScrollView, Swiper, SwiperItem } from '@tarojs/components';
import { useSettings } from '@/hooks/useSettings';
import { ActivityGoods } from './ActivityGoods';
import { navigateTo, navigateWithParams } from '@/utils/router';
import request from '@/utils/request';
import { showInfo } from '@/utils/toast';
import { isWeapp } from '@/utils/platform';
import classNames from 'classnames';
import { CarouselTypeEnum } from '@/constants/enum';

export default function Home() {
  const { bannerList, gridList, activityList, setActivityList } = useSettings();

  const goLocationList = async (id, title: string) => {
    const body: Record<string, any> = {
      id: id,
    };
    const { err, res } = await request.post('goods-service/common-location/getSpuList', body);
    if (res) {
      // 没有商品不跳转
      if (res.length === 0) {
        return showInfo('暂无商品');
      }
      navigateTo({
        url: `/pages/goods/activity/index?ids=${res}&title=${title}`,
      });
    } else {
      console.log(err);
    }
  };

  const goActivityList = async (id, title: string) => {
    const body: Record<string, any> = {
      id: id,
    };
    const { err, res } = await request.post('goods-service/activity-manage/getSpuList', body);
    if (res) {
      // 没有商品不跳转
      if (res.length === 0) {
        return showInfo('暂无商品');
      }
      navigateTo({
        url: `/pages/goods/activity/index?ids=${res}&title=${title}`,
      });
    } else {
      console.log(err);
    }
  };

  // 轮播图点击
  const bannerClick = item => {
    if (item.carouselType === CarouselTypeEnum['跳转链接']) {
      navigateWithParams(
        '/pages/common/webview/index',
        {
          url: encodeURIComponent(item.h5Url),
        },
        { needLogin: false, type: 'navigateTo' },
      );
    } else if (item.carouselType === CarouselTypeEnum['跳转商品列表']) {
      navigateTo({
        url: `/pages/goods/activity/index?ids=${item.spuIdList}`,
      });
    }
  };

  const Banner = () => {
    return (
      <View className="w-full h-164 bg-white rounded-lg">
        {/* 使用 Taro 轮播组件 */}
        <Swiper
          className="w-full h-full"
          autoplay
          interval={6000}
          circular
          indicatorColor="#999"
          indicatorActiveColor="#ff4d4f"
        >
          {bannerList.map((item, index) => (
            <SwiperItem key={index} className="w-full h-full" onClick={() => bannerClick(item)}>
              <Image
                className="w-full h-full object-cover" // 新增 object-cover 让图片填满容器
                src={item.previewUrl}
              />
            </SwiperItem>
          ))}
        </Swiper>
      </View>
    );
  };

  // 金刚位
  const CommonItem = () => {
    // 将gridList没8个分成一组
    const groups = useMemo(() => {
      if (!Array.isArray(gridList)) return [];
      return Array.from({ length: Math.ceil(gridList.length / 8) }, (_, i) =>
        gridList.slice(i * 8, i * 8 + 8),
      );
    }, [gridList]);
    console.log('groups', groups);
    return (
      <View
        className="w-full bg-white rounded-lg"
        style={{ height: gridList.length > 4 ? 240 : 120 }}
      >
        <Swiper
          className="w-full h-full"
          indicatorDots={gridList.length > 8}
          indicatorColor="#999"
          indicatorActiveColor="#ff4d4f"
        >
          {groups.map((list, index) => (
            <SwiperItem key={index} className="w-full h-full">
              <View className="w-full py-10 h-full bg-white rounded-lg flex flex-row flex-wrap">
                {list.map((item, index) => (
                  <View
                    key={index}
                    className="flex flex-col justify-center items-center mt-10"
                    style={{ width: '25%', height: 100 }}
                    onClick={() => goLocationList(item.id, item.title)}
                  >
                    <View className="w-48 h-48 rounded-full bg-gray-100 flex items-center justify-center mb-8">
                      <Image className="w-48 h-48" src={item.previewUrl} />
                    </View>
                    <Text className="text-14 text-4B5563 mt-2">{item.title}</Text>
                  </View>
                ))}
              </View>
            </SwiperItem>
          ))}
        </Swiper>
      </View>
    );
    // return (
    //   <View className="w-full py-10 bg-white rounded-lg flex flex-row flex-wrap">
    //     {gridList.map((item, index) => (
    //       <View
    //         key={index}
    //         className="flex flex-col justify-center items-center mt-10"
    //         style={{ width: '25%' }}
    //         onClick={() => goLocationList(item.id, item.title)}
    //       >
    //         <View className="w-60 h-60 rounded-full bg-gray-100 flex items-center justify-center mb-8">
    //           <Image className="w-64 h-64" src={item.previewUrl} />
    //         </View>
    //         <Text className="text-11 text-gray-700 mt-2">{item.title}</Text>
    //       </View>
    //     ))}
    //   </View>
    // );
  };

  // 活动专区
  const ActivityArea = () => {
    return (
      <View className="w-full bg-white rounded-lg">
        {activityList.length > 0 &&
          activityList.map((item, index) => (
            <View
              key={index}
              className={classNames('w-full bg-gray-100 rounded-lg', index === 0 ? 'mt-10' : '')}
            >
              <View className="flex flex-row justify-between items-center">
                <Text className="text-16 font-bold text-black">{item.title}</Text>
                {item.arrayType != 3 && (
                  <View
                    className="text-14 theme-color"
                    hoverStyle={{ opacity: 0.8 }}
                    onClick={() => goActivityList(item.id, item.title)}
                  >
                    查看全部
                  </View>
                )}
              </View>
              <>
                <ActivityGoods arrayType={item.arrayType} goodsList={item.spuList} />
              </>
            </View>
          ))}
      </View>
    );
  };

  const pageNo = useRef(1);
  const [total, setTotal] = useState(0);
  const [spuList, setSpuList] = useState([]);

  const getSpuList = async (spuIdList: number[]) => {
    const body: Record<string, any> = {
      pageNo: pageNo.current,
      limit: 4,
    };
    body.spuIdList = spuIdList;
    const { err, res } = await request.post('goods-service/goods/search/pageSpuList', body);
    console.log('4444', res);
    if (res.records) {
      res.records.forEach(item => {
        item.spuId = item.id;
        item.minPubPrice = item.pubPrice;
        item.minMarketPrice = item.marketPrice ? '****' : item.marketPrice;
      });
      // 将数据res.records拼接到activityList的spuList
      setActivityList(prev =>
        prev.map(item => {
          if (item.id === activityList[activityList.length - 1].id) {
            item.spuList = item.spuList.concat(res.records);
          }
          return item;
        }),
      );
    }
  };

  const onScrollToLower = async () => {
    const hasSpuIdList = activityList[activityList.length - 1].spuList.map(item => item.spuId);
    if (total === 0) {
      const body: Record<string, any> = {
        id: activityList[activityList.length - 1].id,
      };
      const { err, res } = await request.post('goods-service/activity-manage/getSpuList', body);
      setTotal(res.length);
      setSpuList(res);
      // 剔除重复的spuId
      const newSpuList = res.filter(item => !hasSpuIdList.includes(item));
      setSpuList(newSpuList);
      console.log('newSpuList', newSpuList, res, hasSpuIdList);
      if (newSpuList.length > 0) {
        getSpuList(newSpuList.slice(0, 4));
      }
    } else {
      const newSpuList = spuList.filter(item => !hasSpuIdList.includes(item));
      console.log('newSpuList', hasSpuIdList, spuList, newSpuList);
      if (newSpuList.length > 0) {
        getSpuList(newSpuList.slice(0, 4));
      }
    }
  };

  return (
    <ScrollView
      className="w-full bg-gray-100"
      style={{ height: isWeapp ? 'calc(100% - 60rpx)' : 'calc(100% - 300rpx)' }}
      scrollY
      onScrollToLower={onScrollToLower}
      enhanced={true}
      showScrollbar={false}
    >
      <View className="bg-white rounded-lg pb-20">
        <Banner />
        <CommonItem />
        <View className="px-16">
          <ActivityArea />
        </View>
      </View>
    </ScrollView>
    // <SFListView
    //   className="w-full px-16 box-border"
    //   list={list}
    //   loaded={loaded}
    //   topHeight={84}
    //   renderItem={renderItem}
    //   ListHeaderComponent={

    //   }
    //   emptyProps={{
    //     text: '暂无地址',
    //     imageSizeClassName: 'w-99 h-67',
    //     image: 'svg_empty_address-empty',
    //   }}
    // />
  );
}
