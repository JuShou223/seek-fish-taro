/*
 * @Author: bruce
 * @Date: 2024-08-25 22:27:53
 * @FilePath: /seek-fish-taro/src/components/SFGoods/SFGoodsItem.tsx
 * @Description:
 */
import React from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';
import { navigateTo } from '@/utils/router';
import type { IGlobalComponent } from '@/types/global';

import type { IGoodsItem } from '@/hooks/useGoodsList';
import SFImage from '@/components/SFImage';
import { hoverOpacity } from '@/style/tools';
import { showSuccess } from '@/utils/toast';
import request from '@/utils/request';
import { emit } from '@/libs/eventBus';
import SvgImage from '@/components/base/SvgImage';

interface ISFGoodsItemProps extends IGlobalComponent {
  goods: IGoodsItem; // 商品数据
}

const SFGoodsItem: React.FC<ISFGoodsItemProps> = ({ goods, className, style }) => {
  const handleClick = () => {
    navigateTo({
      url: `/pages/goods/detail/index?id=${goods.id}`,
    });
  };

  const handleLikeClick = async (e: any) => {
    e?.stopPropagation?.();
    console.log('handleLikeClick');

    const status = goods.favorite === 1 ? 2 : 1;

    // 乐观处理 直接改状态
    // onLikeChange?.({
    //   ...goods,
    //   favorite: status === 2 ? 0 : 1,
    // });
    // 发送事件
    emit('goods-favorite', { spuId: goods.id, favorite: status === 2 ? 0 : 1 });

    const { err, res } = await request.post('goods-service/favoriteSpu/favorite', {
      spuId: goods.id,
      status,
    });
    if (err) {
      // 回退
      // onLikeChange?.({
      //   ...goods,
      //   favorite: status === 2 ? 1 : 0,
      // });
      // 发送事件
      emit('goods-favorite', { spuId: goods.id, favorite: status === 2 ? 1 : 0 });
      return;
    }
    showSuccess(status === 2 ? '取消收藏' : '收藏成功');
  };

  const rootClass = classNames('relative w-164 h-273 bg-white tap', className);
  if (!goods) {
    return null;
  }

  return (
    <View className={rootClass} style={style} onClick={handleClick} hoverStyle={{ opacity: 0.7 }}>
      <View className="w-164 h-164 relative">
        <SFImage src={goods.spuImageUrl} className="w-164 h-164" cdnWidth={164} mode="aspectFill" />
        {goods.supportWy === 1 && (
          <View className="absolute top-0 left-0 w-48 h-18">
            <SvgImage name="svg_goods_goods-wyb" className="w-48 h-18" />
          </View>
        )}
      </View>
      <View className="px-6 mt-8 w-164">
        <Text className="font-semibold text-black text-14 ellipsis-single-line" numberOfLines={1}>
          {goods.brandEnName}
        </Text>
        <Text numberOfLines={2} className="mt-4 font-normal text-10 h-28 text-line-2">
          {goods.brandName} {goods.goodsName}
        </Text>
        <View className="flex-row items-end mt-4">
          <Text className="mr-10 font-semibold text-black text-14">¥ {goods.pubPrice}</Text>
          {goods.marketPrice && (
            <Text className="font-normal line-through text-10 text-BDC5CD">
              ¥ {goods.marketPrice}
            </Text>
          )}
        </View>
        <View className="flex flex-row items-center mt-8">
          <SvgImage name="svg_small-shop" className="w-9 h-9" />
          <Text className="ml-6 font-normal text-10 text-6A6A6A">{goods.storeDTO.storeName}</Text>
        </View>
      </View>
      <View
        className="absolute w-16 h-16 top-5 right-6 "
        {...hoverOpacity}
        onClick={handleLikeClick}
      >
        <SvgImage
          name={goods.favorite ? 'svg_goods_goods-like-active' : 'svg_goods_goods-like'}
          className="w-16 h-16 "
        />
      </View>
    </View>
  );
};

export default SFGoodsItem;
