import Checkbox from '@/components/base/Checkbox';
import SFImage from '@/components/SFImage';
import SFSwipeAction, { ISwipeActionOption } from '@/components/SFSwipeAction';
import { IBrand } from '@/pages/goods/category/types';
import { ICartItem, ICartStoreItem } from '@/store/cart';
import { hoverOpacity, hoverWhite } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import { Image, Text, View } from '@tarojs/components';
import React, { useCallback } from 'react';
import InputNumber from '@/components/base/InputNumber';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { emit } from '@/libs/eventBus';
import { isWeapp } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';

interface IProps {
  item: ICartItem;
  supportWy: 0 | 1;
  disabled: boolean;
  onRemove: (id: string) => void;
  onCheckedChange: (checked: boolean, id: string) => void;
  onSpecChange: (item: ICartItem) => void;
}

const defaultOptions = [
  { text: '移入收藏', style: { backgroundColor: '#BDBDBD' } },
  { text: '删除', style: { backgroundColor: '#FF4848' } },
];

const CartGoodsRow: React.FC<IProps> = ({
  item,
  onRemove,
  supportWy,
  onCheckedChange,
  onSpecChange,
  disabled,
}) => {
  // 下架状态
  const isDown = item.state !== 1;

  const moveToLike = async () => {
    const { err, res } = await request.get('trade-service/v1/shoppingCart/moveFavorites', {
      skuId: item.skuId,
    });
    console.log('🚀 ~ likeCartItem ~ err:', err);
    if (!err) {
      // 移除成功 发送事件刷新购物车
      onRemove(item.id);
    }
  };

  const deleteCartItem = async () => {
    const { err, res } = await request.post('trade-service/v1/shoppingCart/cartRemove', {
      ids: [item.id],
    });
    if (!err) {
      // 删除成功 发送事件刷新购物车
      onRemove(item.id);
    }
  };

  const handleCheckedChange = (checked: boolean) => {
    onCheckedChange(checked, item.id);
  };

  const handleOptionsClick = async (options: ISwipeActionOption, index: number) => {
    console.log('🚀 ~ handleOptionsClick ~ options:', options);
    if (options.text === '移入收藏') {
      Taro.showLoading();
      await moveToLike();
      Taro.hideLoading();
    } else if (options.text === '删除') {
      Taro.showLoading();
      await deleteCartItem();
      Taro.hideLoading();
    }
  };

  const handleCountChange = async (value: number) => {
    const { err, res } = await request.post('trade-service/v1/shoppingCart/cartAppend', {
      skuId: item.skuId,
      newCount: value,
    });
    if (!err) {
      emit('cart-update');
    }
  };

  const handleSpecClick = (e: any) => {
    if (isWeapp) e.stopPropagation();
    onSpecChange(item);
  };

  return (
    <SFSwipeAction options={defaultOptions} onClick={handleOptionsClick}>
      <View
        className="box-border flex flex-row w-screen px-16 pt-8 pb-12 bg-white"
        {...hoverWhite}
        onClick={() => {
          if (isDown) return;
          navigateTo({
            url: `/pages/goods/detail/index?id=${item.spuId}`,
          });
        }}
      >
        <Checkbox
          className="mt-36"
          checked={item.selected}
          onChange={handleCheckedChange}
          disabled={disabled || isDown}
        />
        <View className="relative mt-4 w-80 h-80 ml-18 mr-9">
          <SFImage className="absolute top-0 left-0 w-80 h-80" cdnWidth={80} src={item.spuImage} />
          {supportWy === 1 && (
            <View className="absolute top-0 left-0 w-32 h-12">
              <SvgImage name="svg_goods_cart_wyb-logo" className="w-32 h-12" />
            </View>
          )}
          {isDown && (
            <View className="absolute top-0 left-0 w-80 h-80 bg-F3F5F780 flex flex-col items-center justify-center">
              <View className="bg-2C2A2DCC box-border rounded-4 h-22 w-48 flex flex-row items-center justify-center">
                <Text className="text-10 text-white">商品下架</Text>
              </View>
            </View>
          )}
        </View>
        <View className="flex flex-col w-220">
          <Text className="font-semibold text-14 text-2C2A2D">{item.brandEnName}</Text>
          <Text className="mt-4 text-10 text-2C2A2D ellipsis-single-line" numberOfLines={1}>
            {item.brandName} {item.spuName}
          </Text>

          {!isDown &&
            (item.spec ? (
              <View className="flex flex-row items-center mt-4" {...hoverOpacity}>
                <View
                  className="flex flex-row items-center h-20 pl-5 border border-solid border-F5F5F5 rounded-4 pr-13"
                  onClick={handleSpecClick}
                >
                  <View className="mr-5 text-10 text-6A6A6A">{item.spec}</View>
                  <SvgImage name="svg_goods_cart_down" className="h-5 w-9" />
                </View>
              </View>
            ) : (
              <View className="h-24" />
            ))}

          <View className="flex flex-row items-center justify-between mt-5 grow">
            {isDown ? (
              <Text className="text-10 text-6A6A6A">商品已不能购买</Text>
            ) : (
              <>
                <Text className="font-medium text-2C2A2D text-12">¥ {item.amountPrice}</Text>
                <InputNumber
                  value={item.buyCount}
                  onChange={handleCountChange}
                  min={1}
                  size={20}
                  max={item.canBuyCount}
                />
              </>
            )}
          </View>
        </View>
      </View>
    </SFSwipeAction>
  );
};

export default React.memo(CartGoodsRow);
