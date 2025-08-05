import Taro from '@tarojs/taro';
import React, { useEffect, useMemo, useState } from 'react';
import { View, Image, Text, Input, ScrollView } from '@tarojs/components';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea } from '@/utils/screen';
import SFLayout from '@/layouts';
import SFGoodsItem from '@/components/SFGoods/SFGoodsItem';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';
import { IGoodsItem } from '@/hooks/useGoodsList';
import request from '@/utils/request';
import SFEmpty from '@/components/SFEmpty';

interface IHistoryGroup {
  dateTime: string;
  spuList: IGoodsItem[];
}

export default function History() {
  const [searchValue, setSearchValue] = useState(''); // 搜索值
  const [finish, setFinish] = useState(false); // 是否完成
  const [historyList, setHistoryList] = useState<IHistoryGroup[]>([]); // 商品列表（按天分组）

  const { containerHeight } = useScrollViewHook({ topHeight: 56, bottomHeight: 0 });

  const [init, setInit] = useState(false);
  const handleSearchClick = async (lastDate: string, reset = true) => {
    if (!reset && finish) return;
    // 搜索
    const body = {
      searchAfterTime: lastDate || '',
      keyword: searchValue || '',
    };
    const { err, res } = await request.post<IHistoryGroup[]>(
      'goods-service/goodsSpu/browsingHistory',
      body,
    );

    if (!init) setInit(true);
    if (res) {
      if (res && (res[0]?.spuList?.length || 0) === 0) {
        setFinish(true);
      }
      if (reset) {
        setHistoryList([...res]); // 重置列表
      } else {
        setHistoryList([...historyList, ...res]); // 新增
      }
    }
  };

  Taro.useDidShow(() => {
    handleSearchClick('');
  });

  const renderInputSearchBar = () => {
    return (
      <View className="flex flex-row items-center h-36 py-10">
        <View
          className={classNames(
            'h-36 box-border bg-F6F6F6 border border-solid border-E8E8E8 flex flex-row items-center px-14 rounded-4 w-345',
          )}
        >
          <SvgImage name="svg_search-gray" className="w-18 h-18" />
          <Input
            className="font-medium text-black ml-13 text-16 grow"
            type="text"
            value={searchValue}
            onInput={e => {
              const value = e.detail.value;
              setSearchValue(value);
              return value;
            }}
            placeholder="商品标题/品牌"
            confirmType="search"
            onConfirm={() => handleSearchClick('')}
            // alwaysEmbed
            controlled
          />
        </View>
        {/* <View
          className="ml-16 mr-12 font-normal text-black text-14"
          hoverStyle={{ opacity: 0.7 }}
          onClick={() => handleSearchClick()}
        >
          搜索
        </View> */}
      </View>
    );
  };

  const renderTitle = (date: string) => {
    return <View className="text-16 pl-17 mb-11">{date}</View>;
  };

  const renderGoodsGroup = (item: IHistoryGroup) => {
    return (
      <View>
        {renderTitle(item.dateTime)}
        <View className="w-full box-border px-16 flex flex-row flex-wrap justify-between">
          {item.spuList.map((spu, index) => {
            return <SFGoodsItem key={index} goods={spu} className="mb-12" />;
          })}
        </View>
      </View>
    );
  };

  const renderGoodsList = () => {
    return (
      <ScrollView
        className={classNames('box-border w-full pt-12')}
        style={{ height: containerHeight, paddingBottom: bottomSafeArea() }}
        scrollY
        enhanced
        showScrollbar={false}
        onScrollToLower={() =>
          handleSearchClick(historyList[historyList.length - 1]?.dateTime, false)
        }
      >
        {historyList.map((item, index) => {
          return renderGoodsGroup(item);
        })}
      </ScrollView>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        showLeftIcon: true,
        leftIcon: 'back',
        title: '我的足迹',
        children: null,
      }}
    >
      <View className="flex flex-col items-center" style={{ flex: 1 }}>
        {renderInputSearchBar()}
        {init && historyList.length === 0 ? (
          <SFEmpty text="暂无商品" top={160} />
        ) : (
          renderGoodsList()
        )}
      </View>
    </SFLayout>
  );
}
