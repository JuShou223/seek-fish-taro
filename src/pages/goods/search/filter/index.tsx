import { View, Text } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import { useState } from 'react';
import SFPopup from '@/components/SFPopup/index';
import FilterBrand from '@/pages/goods/search/filter/FilterBrand';
import FilterMore from '@/pages/goods/search/filter/FilterMore';
import { isWeapp } from '@/utils/platform';
import classNames from 'classnames';

const SearchFilter = ({ onSortChange, onBrandChange, onChangeMore }) => {
  const [sortType, setSortType] = useState(0);

  const changeSort = () => {
    const newSortType = sortType === 0 ? 3 : sortType === 3 ? 4 : 0;
    setSortType(newSortType);
    onSortChange(newSortType);
  };
  const [showFilter, setShowFilter] = useState(false);

  const [brandId, setBrandId] = useState(0);
  const [marketPriceStart, setMarketPriceStart] = useState('');
  const [marketPriceEnd, setMarketPriceEnd] = useState('');

  const [showFilterMore, setShowFilterMore] = useState(false);

  const changeMoreValue = item => {
    setBrandId(item.brandId);
    setMarketPriceStart(item.marketPriceStart);
    setMarketPriceEnd(item.marketPriceEnd);
    onChangeMore(item);
    setShowFilterMore(false);
  };

  const handleBrandChange = item => {
    onBrandChange(item);
    setShowFilter(false);
  };

  return (
    <>
      <View
        className={classNames(
          'flex flex-row justify-between',
          isWeapp ? 'pt-16 mx-16' : 'px-16 pt-10',
        )}
        style={{ width: isWeapp ? '-webkit-fill-available' : '100%' }}
      >
        <View
          className="border px-8 py-4 rounded-6 border-E8E8E8 flex flex-row items-center"
          style={{ border: '2rpx solid #E8E8E8' }}
          onClick={changeSort}
        >
          <Text className="mr-4 text-14 text-black">价格</Text>
          {isWeapp ? (
            sortType === 0 ? (
              <SvgImage name="svg_sort_normal" className="w-20 h-20" />
            ) : sortType === 3 ? (
              <SvgImage name="svg_sort_up" className="w-20 h-20" />
            ) : (
              <SvgImage name="svg_sort_down" className="w-20 h-20" />
            )
          ) : (
            <SvgImage
              name={
                sortType === 0
                  ? 'svg_sort_normal'
                  : sortType === 3
                    ? 'svg_sort_up'
                    : 'svg_sort_down'
              }
              color="#9CA3AF"
              className="w-20 h-20"
            />
          )}
        </View>
        <View
          className="border px-8 py-4 rounded-6 border-E8E8E8 flex flex-row items-center"
          style={{ border: '2rpx solid #E8E8E8' }}
          onClick={() => setShowFilter(true)}
        >
          <Text className="mr-4 text-14 text-black">品牌</Text>
          {isWeapp ? (
            <SvgImage name="svg_goods_cart_down" className="w-14 h-9" />
          ) : (
            <SvgImage name="svg_goods_cart_down" color="#9CA3AF" className="w-20 h-20" />
          )}
        </View>
        <View
          className="border px-8 py-4 rounded-6 border-E8E8E8 flex flex-row items-center"
          style={{ border: '2rpx solid #E8E8E8' }}
          onClick={() => setShowFilterMore(true)}
        >
          <Text className="mr-4 text-14 text-black">筛选</Text>
          {isWeapp ? (
            <SvgImage name="svg_icon_filter" className="w-18 h-18" />
          ) : (
            <SvgImage name="svg_icon_filter" color="#000" className="w-20 h-20" />
          )}
        </View>
        <SFPopup show={showFilter} top={isWeapp ? 88 : -40} onClose={() => setShowFilter(false)}>
          <FilterBrand onBrandClick={item => handleBrandChange(item)} />
        </SFPopup>
        <SFPopup
          show={showFilterMore}
          top={isWeapp ? 88 : -40}
          onClose={() => setShowFilter(false)}
        >
          <FilterMore
            onMoreChange={item => changeMoreValue(item)}
            brandId={brandId}
            marketPriceEnd={marketPriceEnd}
            marketPriceStart={marketPriceStart}
          />
        </SFPopup>
      </View>
    </>
  );
};
export default SearchFilter;
