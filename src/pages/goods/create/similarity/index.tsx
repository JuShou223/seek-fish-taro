import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';
import SFLayout from '@/layouts';
import { emit, useEventBus } from '@/libs/eventBus';
import { useAppStore } from '@/store';
import { hoverOpacity, hoverWhite } from '@/style/tools';
import request from '@/utils/request';
import { navigateBack } from '@/utils/router';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { ISearchGoodsItem } from '@/pages/goods/create/type';
import classNames from 'classnames';

import './index.scss';

export default function Similarity() {
  const { url = '', id } = useRouter().params;
  const { statusBarHeight, navigationHeight, updateStatus } = useAppStore();

  const [list, setList] = useState<ISearchGoodsItem[]>([]);

  const loadData = async () => {
    Taro.showLoading({
      title: '加载中...',
    });

    // /app/imageSearch/search
    const { err, res } = await request.get<ISearchGoodsItem[]>(
      'io-service/app/imageSearch/search',
      {
        url,
        topK: 4,
      },
    );
    if (!err && res) {
      console.log(res);
      setList(res);
    }
    Taro.hideLoading();
  };

  useEffect(() => {
    loadData();
  }, []);

  const renderItem = (info: ListRenderItemInfo<ISearchGoodsItem>) => {
    const { item, index } = info;
    return (
      <View
        className={classNames('w-171 bg-white mb-12 flex flex-col pb-8 box-border', {
          'mr-11': index % 2 === 0,
        })}
        // {...hoverWhite}
        {...hoverOpacity}
        key={item.id}
        onClick={() => {
          // 发送事件 返回上级页面
          emit('scan-goods-result', item);
          navigateBack();
        }}
      >
        <SFImage className="w-171 h-171" src={item.images?.[0]} cdnWidth={171} />

        <View className="flex flex-col mt-8 box-border">
          <Text className="text-16 text-2C2A2D font-semibold ellipsis-single-line">
            {item.brandInfo.brandNameEn}
          </Text>
          <Text numberOfLines={2} className="mt-4 text-14 h-40 text-line-2">
            {item.goodsName}
            {/* {item.brand} {item.series} {item.model} */}
          </Text>
          <Text className="mt-4 font-semibold text-2C2A2D text-16">¥ {item.sellingPrice}</Text>
        </View>
      </View>
    );
  };

  return (
    <SFLayout>
      <View className="bg-black w-full">
        <View
          className="h-90 flex relative"
          style={{
            marginTop: statusBarHeight,
          }}
        >
          <View className="w-52 h-52 bg-white rounded-4 mt-24 ml-15 border-2 border-solid border-white relative box-border">
            <View className="w-48 h-48 rounded-4 overflow-hidden">
              <SFImage src={decodeURIComponent(url)} className="w-full h-full" cdnWidth={48} />
            </View>
            <View className="sp-triangle"></View>
          </View>
          <View
            className="absolute bottom-16 right-16"
            onClick={() => {
              navigateBack();
            }}
            {...hoverOpacity}
          >
            <SvgImage className="w-24 h-24" name="svg_close_white" />
          </View>
        </View>
      </View>
      <View className="w-full h-44 flex flex-row items-center justify-center">
        <View className="text-18 text-black font-medium">相似商品</View>
      </View>
      <SFListView
        list={list}
        renderItem={renderItem}
        className="h-full px-12 box-border"
        topHeight={90 + 44}
        numColumns={2}
      />
    </SFLayout>
  );
}
