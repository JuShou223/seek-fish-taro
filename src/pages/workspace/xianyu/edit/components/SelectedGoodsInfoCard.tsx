/*
 * @Author: bruce
 * @Date: 2024-09-23 23:37:45
 * @FilePath: /seek-fish-taro/src/pages/goods/create/components/TitleImageRow.tsx
 * @Description:
 */
import SFImage from '@/components/SFImage';
import SFTextarea from '@/components/SFTextarea';
import SFUploader, { IUploaderFile } from '@/components/SFUploader';
import { IBrand } from '@/pages/goods/category/types';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import { useGoodsStore } from '@/store/goods';
import { navigateTo, navigateBack } from '@/utils/router';
import { Image, Swiper, SwiperItem, Text, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback } from 'react';

const SelectedGoodsInfoCard: React.FC<any> = ({ openBackConfirm }) => {
  const { spuImageFiles, brandInfo, goodsName, singleSku } = useGoodsStore(state => state);

  return (
    <Block className="mt-13">
      <View className="flex flex-row justify-between">
        <View>
          <Text>已选择商品</Text>
        </View>
        <View onClick={openBackConfirm}>
          <Text className="text-007AFF text-12">重新选择</Text>
        </View>
      </View>
      <View className="flex flex-row items-center bg-white h-90 w-249">
        {spuImageFiles?.length && (
          <View className="w-64 h-64 overflow-hidden border border-solid rounded-4 border-F9F9F9 shrink-0">
            <SFImage className="w-64 h-64 shrink-0" src={spuImageFiles[0].url} cdnWidth={64} />
          </View>
        )}
        <View className="flex flex-col ml-10 grow w-0">
          <View className="flex flex-row justify-between items-center">
            <View className="text-2C2A2D text-16 font-semibold">{brandInfo?.brandNameEn}</View>
          </View>
          <Text numberOfLines={2} className="mt-4 text-2C2A2D text-12 text-line-2">
            {brandInfo?.brandName} {goodsName}
          </Text>
          <Text className="text-12 text-2C2A2D mt-4 font-semibold">¥ {singleSku?.pubPrice}</Text>
        </View>
      </View>
    </Block>
  );
};

export default React.memo(SelectedGoodsInfoCard);
