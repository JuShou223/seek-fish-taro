import SFImage from '@/components/SFImage';
import { IBrand } from '@/pages/goods/category/types';
import { navigateTo } from '@/utils/router';
import { Swiper, SwiperItem, View } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

interface IGoodsDetailBannerProps {
  images?: string[];
}

const GoodsDetailBanner: React.FC<IGoodsDetailBannerProps> = ({ images = [] }) => {
  if (images.length === 0) {
    return <View className="w-375 h-379 shrink-0" />;
  }
  return (
    <Swiper
      className="w-full h-379 shrink-0"
      indicatorActiveColor="#2C2A2D"
      indicatorColor="#D9D9D9"
      indicatorDots
      autoplay
      circular
    >
      {images.map((item, index) => (
        <SwiperItem key={index} className="w-375">
          <SFImage className="w-375 h-379" src={item} cdnWidth={375} mode="aspectFill" />
        </SwiperItem>
      ))}
    </Swiper>
  );
};

export default React.memo(GoodsDetailBanner);
