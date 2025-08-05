import { Text, View, Input } from '@tarojs/components';
import { useEffect, useState } from 'react';
import SvgImage from '@/components/base/SvgImage';
import { useBrandStore } from '@/store/brand';
import { useOtherStore } from '@/store';
import classNames from 'classnames';
import { isIOS } from '@/utils/platform';

const FilterMore = ({ brandId, marketPriceStart, marketPriceEnd, onMoreChange }) => {
  const brandStore = useBrandStore() as any;
  const otherStore = useOtherStore();
  const { hotBrandList, groupBrandList, loadData } = brandStore;
  const { dictCs } = otherStore;
  const [moreBrandId, setMoreBrandId] = useState(brandId);
  const [moreMarketPriceStart, setMoreMarketPriceStart] = useState(marketPriceStart);
  const [moreMarketPriceEnd, setMoreMarketPriceEnd] = useState(marketPriceEnd);
  const [csValue, setCsValue] = useState('全部');

  useEffect(() => {
    if (!groupBrandList || groupBrandList.length === 0) {
      loadData();
    }
  }, [groupBrandList, loadData]);

  useEffect(() => {
    if (!dictCs || dictCs.length === 0) {
      // initDictCs method should be available in otherStore
      if ('initDictCs' in otherStore && typeof otherStore.initDictCs === 'function') {
        otherStore.initDictCs();
      }
    }
  }, [dictCs, otherStore]);

  return (
    <View className="bg-white" style="min-height: 100%">
      <View className="flex flex-row justify-between pb-10 px-20">
        <Text className="text-18 text-black font-bold">筛选更多</Text>
        <View className="flex flex-row">
          <View
            className="ml-16 font-normal text-white py-4 px-14 rounded-6 text-14 bg-BDBDBD"
            hoverStyle={{ opacity: 0.7 }}
            onClick={() => {
              setMoreBrandId(0);
              setMoreMarketPriceStart('');
              setMoreMarketPriceEnd('');
              setCsValue('全部');
            }}
          >
            重置
          </View>
          <View
            className="ml-16 font-normal text-white py-4 px-14 rounded-6 text-14 bg-1E40AF"
            hoverStyle={{ opacity: 0.7 }}
            onClick={() =>
              onMoreChange({
                brandId: moreBrandId,
                marketPriceStart: moreMarketPriceStart,
                marketPriceEnd: moreMarketPriceEnd,
                cs: csValue,
              })
            }
          >
            确认
          </View>
        </View>
      </View>
      <View className="px-20 flex flex-row justify-between items-center mb-10">
        <Text className="text-16 text-black font-bold">品牌</Text>
        <View className="text-14 text-1E40AF flex flex-row items-center">
          查看全部
          <SvgImage name="svg_right-arrow" className="w-12 h-12 ml-4" color="#1E40AF" />
        </View>
      </View>
      <View className="flex flex-row px-20 mb-20 flex-wrap">
        <View
          className={classNames('flex px-12 py-4 text-14 mr-6 mb-12 rounded-20', {
            'bg-1E40AF text-white': moreBrandId === 0,
            'bg-F9FAFB': moreBrandId !== 0,
          })}
          onClick={() => setMoreBrandId(0)}
        >
          全部
        </View>
        {hotBrandList &&
          hotBrandList.map((item, index) => {
            return (
              <View
                key={item.id || index}
                className={classNames('flex px-12 py-4 mr-6 text-14 mb-12 rounded-20', {
                  'bg-1E40AF text-white': moreBrandId === item.id,
                  'bg-F9FAFB': moreBrandId !== item.id,
                })}
                onClick={() => setMoreBrandId(item.id)}
              >
                {item.brandName}
              </View>
            );
          })}
      </View>
      <View className="px-20 flex flex-row justify-between items-center mb-10">
        <Text className="text-16 text-black font-bold">价格区间</Text>
      </View>
      <View className="flex flex-row items-center mb-20 px-20">
        <View
          style={{
            flex: 1,
            width: 0,
            marginRight: 10,
            backgroundColor: '#F9FAFB',
            paddingTop: isIOS() ? 10 : 5,
            paddingBottom: isIOS() ? 10 : 5,
            paddingLeft: 10,
            paddingRight: 10,
            borderRadius: 8,
          }}
        >
          <Input
            placeholder="最低价"
            cursorColor="#1E40AF"
            style={{ fontSize: isIOS() ? 17 : 14, caretColor: '#1E40AF' }}
            value={moreMarketPriceStart}
            onInput={e => {
              const value = e.detail.value;
              setMoreMarketPriceStart(value);
              return value;
            }}
          />
        </View>
        <Text>-</Text>
        <View
          style={{
            flex: 1,
            width: 0,
            marginLeft: 10,
            backgroundColor: '#F9FAFB',
            paddingTop: isIOS() ? 10 : 5,
            paddingBottom: isIOS() ? 10 : 5,
            paddingLeft: 10,
            paddingRight: 10,
            borderRadius: 8,
          }}
        >
          <Input
            placeholder="最高价"
            cursorColor="#1E40AF"
            style={{ fontSize: isIOS() ? 17 : 14, caretColor: '#1E40AF' }}
            value={moreMarketPriceEnd}
            onInput={e => {
              const value = e.detail.value;
              setMoreMarketPriceEnd(value);
              return value;
            }}
          />
        </View>
      </View>
      <View className="px-20 flex flex-row justify-between items-center mb-10">
        <Text className="text-16 text-black font-bold">成色</Text>
      </View>
      <View className="flex flex-row px-20 mb-20 flex-wrap">
        <View
          className={classNames('flex px-12 py-4 text-14 mr-6 mb-12 rounded-20', {
            'bg-1E40AF text-white': csValue === '全部',
            'bg-F9FAFB': csValue !== '全部',
          })}
          onClick={() => setCsValue('全部')}
        >
          全部
        </View>
        {dictCs &&
          dictCs.map((item, index) => {
            return (
              <View
                key={item.dictValue || index}
                className={classNames('flex px-12 py-4 mr-6 text-14 mb-12 rounded-20', {
                  'bg-1E40AF text-white': csValue === item.dictValue,
                  'bg-F9FAFB': csValue !== item.dictValue,
                })}
                onClick={() => setCsValue(item.dictValue)}
              >
                {item.dictValue}
              </View>
            );
          })}
      </View>
    </View>
  );
};

export default FilterMore;
