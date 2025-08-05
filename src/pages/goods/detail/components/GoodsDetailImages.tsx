/*
 * @Author: bruce
 * @Date: 2025-02-10 10:16:26
 * @FilePath: /seek-fish-taro/src/pages/goods/detail/components/GoodsDetailImages.tsx
 * @Description:
 */
import SFImage from '@/components/SFImage';
import { useOtherStore } from '@/store';
import { navigateTo } from '@/utils/router';
import { Swiper, SwiperItem, View, Text, Image } from '@tarojs/components';
import React, { useCallback, useMemo } from 'react';

interface IGoodsDetailImagesProps {
  // images?: string[];
  value?: string;
}

const GoodsDetailImages: React.FC<IGoodsDetailImagesProps> = ({ value = '' }) => {
  if (!value) return null;
  let res: { type: 1 | 2; value: string }[] = [];
  try {
    res = JSON.parse(value);
  } catch (error) {
    console.error('🚀 ~ GoodsDetailImages ~ error:', error);
    return null;
  }

  const handleImageTap = (index: number) => {
    useOtherStore.setState(() => ({
      viewImageUrls: res.map(item => item.value),
    }));
    navigateTo({
      url: `/pages/universal/viewImages/index?index=${index}`,
    });
  };

  return (
    <View className="box-border flex flex-col w-full pb-32">
      {res.map((item, index) => {
        if (item.type === 1) {
          return (
            <Text key={index} className="mt-10 text-14 text-2C2A2D">
              {item.value}
            </Text>
          );
        } else {
          return (
            <View
              key={index}
              className="flex items-center justify-center w-full"
              onClick={() => handleImageTap(index)}
            >
              <SFImage
                className="w-full"
                mode="widthFix"
                src={item.value}
                key={index}
                cdnWidth={375}
              />
            </View>
          );
        }
      })}
    </View>
  );
};

export default React.memo(GoodsDetailImages);
