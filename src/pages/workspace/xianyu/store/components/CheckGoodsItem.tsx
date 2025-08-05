import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import SFSwipeAction, { ISwipeActionOption } from '@/components/SFSwipeAction';
import { ConsignmentGoodsStatus, ConsignmentGoodsStatusMap } from '@/constants/library';
import { emit } from '@/libs/eventBus';
import { IBrand } from '@/pages/goods/category/types';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { hoverOpacity, hoverWhite } from '@/style/tools';
import request from '@/utils/request';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { showInfo, showSuccess } from '@/utils/toast';
import { Swiper, SwiperItem, Text, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import React, { useCallback, useMemo, useRef, useState } from 'react';

interface IProps {
  item: ISaleGoodsItem;
  checkId: number;
  checkGoodsItem: (id: number) => void;
  goodsType: 0 | 1 | 2; // 0:自有商品 1:寄售商品 2:受托商品
}

const LibraryGoodsItem: React.FC<IProps> = ({ item, checkId, checkGoodsItem }) => {
  const handleRowClick = () => {
    checkGoodsItem(item.id);
  };

  return (
    <SFSwipeAction key={item.id}>
      <View
        className="px-16 py-12 box-border w-screen shrink-0 bg-white border-b-1px tap-white flex flex-col"
        key={item.id}
        hoverStyle={{ backgroundColor: '#efefef' }}
        onClick={handleRowClick}
      >
        <View className="flex flex-row items-center">
          <View className="mr-8">
            {checkId === item.id ? (
              <SvgImage name="svg_xianyu_checked" className="w-16 h-16" />
            ) : (
              <SvgImage name="svg_xianyu_check" className="w-16 h-16" />
            )}
          </View>
          <SFImage className="w-64 h-64 shrink-0" src={item.spuImageUrl} cdnWidth={64} />
          <View className="flex flex-col ml-10 grow w-0">
            <View className="flex flex-row justify-between items-center">
              <View className="text-2C2A2D text-16 font-semibold">{item.brandEnName}</View>
            </View>
            <Text numberOfLines={2} className="mt-4 text-2C2A2D text-12 text-line-2">
              {item.brandName} {item.goodsName}
            </Text>
            <Text className="text-12 text-2C2A2D mt-4 font-semibold">¥ {item.pubPrice}</Text>
          </View>
        </View>
      </View>
    </SFSwipeAction>
  );
};

export default React.memo(LibraryGoodsItem);
