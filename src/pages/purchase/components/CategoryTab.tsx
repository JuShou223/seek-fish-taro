import React from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button, ScrollView } from '@tarojs/components';
import classNames from 'classnames';

import { navigateTo } from '@/utils/router';
import { useCategoryStore } from '@/store/category';
import SvgImage from '@/components/base/SvgImage';

interface ICategoryTabProps {
  initTab?: number;
  onChange?: (index: number) => void;
  className?: string;
  style?: any;
}

const CategoryTab: React.FC<ICategoryTabProps> = ({
  initTab = 0,
  onChange,
  className,
  style = {},
}) => {
  const containerClass = classNames(
    'flex flex-row justify-between items-center shrink-0',
    'w-screen h-36 px-16',
    'box-border',
    className,
  );
  const categoryStore = useCategoryStore();

  const handleTabChange = (index: number) => {
    // setCurrent(index);
    categoryStore.setCurrent(index);

    onChange?.(index);
  };

  const handleTabMenuClick = () => {
    navigateTo({ url: '/pages/goods/category/index' });
  };

  return (
    <View className={containerClass} style={style}>
      <ScrollView scrollX className="w-300" enableFlex enhanced>
        <View className="flex flex-row items-center h-36">
          {categoryStore.list.map((tab, index) => (
            <View
              key={index}
              className={classNames('shrink-0 h-36 flex flex-row items-center', {
                'pr-20': index !== categoryStore.list.length - 1,
              })}
              onClick={() => handleTabChange(index)}
              hoverStyle={{ opacity: 0.7 }}
            >
              <Text
                className={classNames(
                  'text-2C2A2D',
                  index === categoryStore.current ? 'text-16 font-semibold' : 'text-14 font-normal',
                )}
              >
                {tab.categoryName}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View
        className="flex flex-row items-center shrink-0 w-43"
        onClick={handleTabMenuClick}
        hoverStyle={{ opacity: 0.7 }}
      >
        <SvgImage name="svg_tab-menu" className="w-16 h-16 mr-1" />
        <Text className="text-14 text-2C2A2D font-normal shrink-0">分类</Text>
      </View>
    </View>
  );
};

export default CategoryTab;
