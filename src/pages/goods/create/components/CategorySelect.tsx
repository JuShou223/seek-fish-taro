import { IBrand, ICategoryTree } from '@/pages/goods/category/types';
import { useGoodsStore } from '@/store/goods';
import { Image, ScrollView, Swiper, SwiperItem, Text, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { hoverOpacity } from '@/style/tools';
import SFSearch from '@/components/SFSearch';
import request from '@/utils/request';
import SvgIcon from '@/components/base/SvgIcon';
import SvgImage from '@/components/base/SvgImage';

interface ICategorySelectProps {
  onClose: () => void;
  onSelect: (value: ICategoryTree) => void;
}

const CategorySelect: React.FC<ICategorySelectProps> = ({ onClose, onSelect }) => {
  const setGoodsState = useGoodsStore(state => state.setState);
  // const list = useCategoryStore(state => state.list);
  const [list, setList] = useState<ICategoryTree[]>([]);
  const [current, setCurrent] = useState(0);
  const [subCurrent, setSubCurrent] = useState(-1);

  const currentCategory = useMemo(() => list[current], [current, list]);
  const subCurrentCategory = useMemo(
    () => currentCategory?.child?.[subCurrent],
    [currentCategory, subCurrent],
  );

  const initCategoryList = async () => {
    const { err, res } = await request.get<ICategoryTree[]>('goods-service/category/tree', {
      isShowAll: false,
    });
    if (res) {
      console.log('🚀 ~ initData ~ res:', res);
      setList(res);
    }
  };

  useEffect(() => {
    initCategoryList();
  }, []);

  const rootClass = classNames('flex flex-col w-full h-full');
  const handleSearch = useCallback(value => {
    console.log('🚀 ~ handleSearch ~ value:', value);
  }, []);

  const onCategoryChange = (index: number, item: ICategoryTree) => {
    // 清除子分类
    setSubCurrent(-1);
    // 设置左侧选中
    setCurrent(index);
    // 设置热门品牌
    // setHotBrandList(item.productBrandList || []);
  };

  const handleSubCategoryClick = (index: number, item: ICategoryTree) => {
    setSubCurrent(index);
    onSelect(item);
    onClose();
  };

  const renderLeftBlock = (item: ICategoryTree, index: number) => {
    return (
      <View
        key={item.id}
        className={classNames('h-66 w-80 flex justify-center items-center tap', {
          'bg-white': current === index,
        })}
        onClick={() => onCategoryChange(index, item)}
        hoverStyle={{ opacity: 0.7 }}
      >
        <Text
          className={classNames(
            'text-16 ',
            current === index ? 'text-black font-medium' : 'text-6A6A6A font-normal',
          )}
        >
          {item.categoryName}
        </Text>
      </View>
    );
  };

  return (
    <View className={rootClass}>
      <View className="w-screen flex flex-row justify-between mt-22 pr-23 box-border">
        <View />
        <Text className="text-16 text-2C2A2D font-semibold">选择分类</Text>
        <SvgIcon iconClass="w-12 h-12" icon="svg_close-small" onClick={onClose} />
      </View>
      <SFSearch className="mx-16 mt-15" onSearch={handleSearch} />
      <View className="flex flex-row items-center h-22 pl-13 mt-11 mb-16">
        <View className="text-14 text-2C2A2D mr-12">{currentCategory?.categoryName}</View>
        <SvgImage name="svg_goods_create_triangle" className="w-6 h-10" />
        <View className="text-14 text-2C2A2D ml-14">{subCurrentCategory?.categoryName}</View>
      </View>

      <View
        className="flex flex-row w-screen"
        style={{ height: 560 - 22 - 22 - 36 - 15 - 11 - 22 - 16 }}
      >
        {/* 左侧区块 */}
        <View className="flex flex-col h-full w-80 bg-F3F5F7 shrink-0">
          {list.map(renderLeftBlock)}
        </View>
        <ScrollView scrollY style={{ height: 416 }}>
          {currentCategory?.child?.map((item, index) => {
            return (
              <View
                {...hoverOpacity}
                key={item.id}
                onClick={() => handleSubCategoryClick(index, item)}
                className={classNames(
                  'text-16 mb-20 ml-26 box-border',
                  { 'pt-12': index === 0, 'pb-36': index === currentCategory.child!.length - 1 },
                  subCurrentCategory?.id === item.id ? 'text-F8BF82' : 'text-2C2A2D',
                )}
              >
                {item.categoryName}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

export default React.memo(CategorySelect);
