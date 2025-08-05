import { IBrand, IBrandListItem, IBrandResponse } from '@/pages/goods/category/types';
import { useGoodsStore } from '@/store/goods';
import { Image, ScrollView, Swiper, SwiperItem, Text, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SFSearch from '@/components/SFSearch';
import request from '@/utils/request';
import AllBrandList from '@/pages/goods/category/components/AllBrandList';
import SvgIcon from '@/components/base/SvgIcon';

interface ICategorySelectProps {
  onClose: () => void;
  onSelect: (brand: IBrand) => void;
}

const BrandSelect: React.FC<ICategorySelectProps> = ({ onClose, onSelect }) => {
  const setGoodsState = useGoodsStore(state => state.setState);
  const [list, setList] = useState<IBrandListItem[]>([]);
  const [searchValue, setSearchValue] = useState<string>('');

  const filterList = useMemo(() => {
    if (!searchValue) {
      return list;
    }
    return list
      .filter(item =>
        item.hotBrandList.some(
          brand => brand.brandName.includes(searchValue) || brand.brandNameEn.includes(searchValue),
        ),
      )
      .map(item => ({
        name: item.name,
        hotBrandList: item.hotBrandList.filter(
          brand => brand.brandName.includes(searchValue) || brand.brandNameEn.includes(searchValue),
        ),
      }));
  }, [searchValue, list]);

  const initBrandList = async () => {
    const { err, res } = await request.get<IBrandResponse>(
      'goods-service/goodsBrand/queryAllBrandList',
    );
    if (res) {
      setList(res.groupBrandList || []);
    }
  };

  useEffect(() => {
    initBrandList();
  }, []);

  const rootClass = classNames('flex flex-col w-full h-full');
  const handleSearch = useCallback(value => {
    setSearchValue(value);
  }, []);

  const handleBrandClick = useCallback((brand: IBrand) => {
    onSelect(brand);
    onClose();
  }, []);

  return (
    <View className={rootClass}>
      <View className="w-full flex flex-row justify-between mt-22 pr-23 box-border">
        <View />
        <Text className="text-16 text-2C2A2D font-semibold">选择品牌</Text>
        <SvgIcon iconClass="w-12 h-12" icon="svg_close-small" onClick={onClose} />
      </View>
      <SFSearch className="mx-16 mt-15 shrink-0" onChange={handleSearch} />

      <View className="flex flex-row w-screen px-16 box-border pt-15 pb-10">
        <AllBrandList
          list={filterList}
          listHeight={560 - 22 - 22 - 36 - 15 - 15 - 10}
          onBrandClick={handleBrandClick}
        />
      </View>
    </View>
  );
};

export default React.memo(BrandSelect);
