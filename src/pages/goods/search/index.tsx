import Taro from '@tarojs/taro';
import React, { useMemo, useState } from 'react';
import { View, Image, Text, Input } from '@tarojs/components';

import SFLayout from '@/layouts';
import SFGoodsList from '@/components/SFGoods/SFGoodsList';
import SearchFilter from '@/pages/goods/search/filter';

import { useSearchStore } from '@/store/search';
import classNames from 'classnames';
import { isRN, isWeapp } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';
import { useSearchHook } from '@/hooks/useSearchHook';
import SFImage from '@/components/SFImage';
import { navigateTo } from '@/utils/router';

export default function Search() {
  const [searchValue, setSearchValue] = useState('');
  const [showClear, setShowClear] = useState(false);
  const [inputFocus, setInputFocus] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [sortType, setSortType] = useState(0);
  const [brandId, setBrandId] = useState(0);
  const [marketPriceStart, setMarketPriceStart] = useState('');
  const [marketPriceEnd, setMarketPriceEnd] = useState('');

  const searchStore = useSearchStore();
  const { hotSearchList, recommendList } = useSearchHook();

  const [, updateState] = React.useState({});
  const forceUpdate = React.useCallback(() => updateState({}), []);
  const [showSearchResult, setShowSearchResult] = useState(false);

  const inputRef = React.useRef<any>(null);

  const handleSearchClick = (historyKey?: string) => {
    const value = historyKey || searchValue;
    if (!value) {
      return;
    }
    // 主动让输入框失去焦点
    if (isWeapp) {
      Taro.hideKeyboard();
    } else {
      setInputFocus(false); // H5/RN 端用 focus 属性控制
    }
    searchStore.addHistory(value);
    setKeyword(value);
    // 展示搜索结果
    setShowSearchResult(true);
  };

  const handleHistoryClick = (value: string) => {
    if (showClear) {
      // 删除历史记录
      searchStore.removeHistory(value);
    } else {
      // 点击历史纪录搜索
      setSearchValue(value);
      handleSearchClick(value);
    }
  };

  // 价格排序变化
  const handleSortChange = (type: number) => {
    setSortType(type);
  };

  // 品牌筛选
  const handleBrandChange = (brandInfo: any) => {
    setBrandId(brandInfo ? brandInfo.id : null);
  };

  // 更多筛选
  const handleMoreChange = (moreInfo: any) => {
    setBrandId(moreInfo.brandId ? moreInfo.brandId : null);
    setMarketPriceStart(moreInfo.marketPriceStart);
    setMarketPriceEnd(moreInfo.marketPriceEnd);
  };

  const renderInputSearchBar = () => {
    return (
      <View className="flex flex-row items-center h-36 grow w-full">
        <View
          className={classNames(
            'h-36 bg-F6F6F6 flex flex-row items-center pl-14 pr-6 rounded-4',
            isRN ? 'w-300' : 'mx-16 w-full mt-10',
          )}
        >
          <SvgImage name="svg_search_gray" className="w-20 h-20" />
          <Input
            ref={inputRef}
            className="font-medium text-black ml-13 text-16 grow input-placeholder-custom"
            type="text"
            focus={inputFocus}
            placeholder="搜索奢侈品"
            placeholderTextColor="#9CA3AF"
            value={searchValue}
            onInput={e => {
              const value = e.detail.value;
              setSearchValue(value);
              setInputFocus(true); // 输入时保持focus
              return value;
            }}
            confirmType="search"
            onConfirm={() => handleSearchClick()}
            // alwaysEmbed
            controlled
          />
          {/*<SvgImage name="svg_filter_icon" className="w-20 h-20" />*/}
          <View
            className="ml-16 font-normal text-white py-4 px-14 rounded-6 text-14 bg-1E40AF"
            hoverStyle={{ opacity: 0.7 }}
            onClick={() => handleSearchClick()}
          >
            搜索
          </View>
        </View>
      </View>
    );
  };

  const renderHistory = () => {
    return (
      <View className="box-border flex flex-col w-screen px-16 pt-25">
        <View className="flex flex-row items-center justify-between">
          <View className="font-medium text-6A6A6A text-14">历史搜索</View>

          <View className="flex flex-row items-center">
            {showClear ? (
              [
                <View
                  key="clear-all"
                  className="font-normal text-BDBDBD text-14"
                  hoverStyle={{ opacity: 0.7 }}
                  onClick={() => {
                    Taro.showModal({
                      title: '提示',
                      content: '确定删除全部历史搜索', // 内容
                      confirmText: '确定',
                      confirmColor: '#007AFF',
                      cancelText: '取消',
                      success(result) {
                        if (result.confirm) {
                          searchStore.clearHistory();
                          setShowClear(false);
                        }
                      },
                    });
                  }}
                >
                  全部删除
                </View>,
                <View
                  key="finish"
                  onClick={() => setShowClear(false)}
                  className="ml-20 font-normal text-6A6A6A text-14"
                >
                  完成
                </View>,
              ]
            ) : (
              <View
                className="w-13 h-13"
                hoverStyle={{ opacity: 0.7 }}
                onClick={() => setShowClear(true)}
              >
                <SvgImage name="svg_del-history" className="w-13 h-13" />
              </View>
            )}
          </View>
        </View>
        {/* 纪录区域 */}
        <View className="flex flex-row flex-wrap mt-16">
          {searchStore.history.map((item, index) => (
            <View
              key={item}
              className="flex flex-row items-center h-24 px-10 py-2 mb-16 mr-16 bg-F3F5F7 rounded-20"
              hoverStyle={{ opacity: 0.7 }}
              onClick={() => handleHistoryClick(item)}
            >
              <View className={classNames('text-2C2A2D text-14', { 'mr-10': showClear })}>
                {item}
              </View>
              {showClear && <SvgImage name="svg_del-history-item" className="w-8 h-8" />}
            </View>
          ))}
        </View>

        <View className="font-medium text-6A6A6A text-14">热门搜索</View>
        <View className="flex flex-row flex-wrap mt-16">
          {hotSearchList.map((item, index) => (
            <View
              key={'hot-' + item.keyword}
              className="flex flex-row items-center h-24 px-10 py-2 mb-16 mr-16 bg-F3F5F7 rounded-20"
              hoverStyle={{ opacity: 0.7 }}
              onClick={() => handleHistoryClick(item.keyword)}
            >
              <View className={classNames('text-2C2A2D text-14', { 'mr-10': showClear })}>
                {item.keyword}
              </View>
            </View>
          ))}
        </View>

        <View className="font-medium text-6A6A6A text-14">平台推荐</View>
        {recommendList.map((item, index) => (
          <View
            key={'recommend-' + item.keyword}
            className="flex flex-row items-center px-10 py-4 mt-16 mr-16 rounded-10"
            style={{
              shadowColor: '#aaa',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.2,
              shadowRadius: 2,
              elevation: 2,
              backgroundColor: '#fff',
              boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
            }}
            hoverStyle={{ opacity: 0.7 }}
            onClick={() => {
              navigateTo({
                url: `/pages/goods/detail/index?id=${item.spuId}`,
              });
            }}
          >
            <SFImage
              className="w-64 rounded-6"
              src={item.spuImageUrl}
              mode="widthFix"
              // cdnWidth={375}
              quality={70}
              onLoad={e => {
                Taro.hideLoading();
              }}
            />
            <View className="ml-8 flex flex-col justify-between h-54">
              <View className="text-black text-14 font-bold">{item.goodsName}</View>
              <View className="flex flex-row text-14 text-1E40AF font-bold">
                ¥{item.minPubPrice}
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        showLeftIcon: true,
        leftIcon: 'back',
        children: isRN ? renderInputSearchBar() : null,
      }}
    >
      <View className="flex flex-col items-center">
        {isWeapp && renderInputSearchBar()}
        {!showSearchResult && searchStore.history.length > 0 && renderHistory()}
        {showSearchResult && (
          <>
            <SearchFilter
              onSortChange={handleSortChange}
              onBrandChange={handleBrandChange}
              onChangeMore={handleMoreChange}
            />
            <SFGoodsList
              keyword={keyword}
              sortType={sortType}
              brandId={brandId}
              marketPriceStart={marketPriceStart}
              marketPriceEnd={marketPriceEnd}
              className="mt-18"
              topHeight={18 + (isWeapp ? 36 : 0)}
            />
          </>
        )}
      </View>
      {/* <SFPopup show={showPopup} onClose={() => setShowPopup(false)} /> */}
    </SFLayout>
  );
}
