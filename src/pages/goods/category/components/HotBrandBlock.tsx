import SFImage from '@/components/SFImage';
import { IBrand } from '@/pages/goods/category/types';
import { navigateTo } from '@/utils/router';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

interface IHotBrandBlockProps {
  hotBrandList: IBrand[];
}

const HotBrandBlock: React.FC<IHotBrandBlockProps> = ({ hotBrandList }) => {
  const onClick = (brand: IBrand) => {
    navigateTo({ url: `/pages/goods/brand/index?brandId=${brand.id}` });
  };

  return [
    <View key="hot-brand-title" className="mt-19 font-medium text-black text-16">
      热门品牌
    </View>,
    <View
      key="hot-brands"
      className="flex flex-row flex-wrap justify-start h-178 mt-20 mb-10 shrink-0"
    >
      {hotBrandList.map((brand, index) => (
        <View
          className={classNames('w-82 h-82 tap', {
            'mb-14': index < 3,
            'mr-8': (index + 1) % 3 > 0,
          })}
          key={brand.id}
          hoverStyle={{ opacity: 0.7 }}
          onClick={() => onClick(brand)}
        >
          <SFImage src={brand.brandLogo} className="w-82 h-82" cdnWidth={82} mode="aspectFit" />
        </View>
      ))}
    </View>,
  ];
};

export default React.memo(HotBrandBlock);
