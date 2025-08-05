import Taro from '@tarojs/taro';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFEmpty from '@/components/SFEmpty';

import { useShoppingCartHook } from '@/pages/goods/shoppingcart/hook';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';

import type { ICartStoreItem } from '@/store/cart';
import CartStoreRow from '@/pages/goods/shoppingcart/components/CartStoreRow';
import { useCallback, useMemo, useState } from 'react';
import SFButton from '@/components/SFButton';
import BuyPanel from '@/pages/goods/detail/components/BuyPanel';
import SvgImage from '@/components/base/SvgImage';

export default function Shoppingcart() {
  const {
    list,
    detail,
    loadData,
    refreshing,
    removeItem,
    onCheckedChange,
    onSpecChange,
    onCartSpecChange,
    currentCartItem,
    totalAmount,
    skuCount,
    handleCartPay,
    currentSelectStatus,
    currentSelectStoreId,
    panelType,
    setPanelType,
    loaded,
  } = useShoppingCartHook();

  const panelCurrentIndex = useMemo(() => {
    const skuId = currentCartItem?.skuId;
    const skuDtoList = detail?.skuDtoList;
    if (skuId && skuDtoList) {
      for (let i = 0; i < skuDtoList.length; i++) {
        if (skuDtoList[i].id === skuId) {
          return i;
        }
      }
    }
    return 0;
  }, [currentCartItem, detail]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ICartStoreItem>) => {
      return (
        <CartStoreRow
          info={item}
          onRemove={removeItem}
          onCheckedChange={onCheckedChange}
          onSpecChange={onSpecChange}
          disabled={
            (currentSelectStoreId && currentSelectStoreId !== item.storeId) ||
            (currentSelectStatus !== 2 && item.supportWy !== currentSelectStatus)
          }
        />
      );
    },
    [currentSelectStatus],
  );

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '购物车', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="flex flex-col justify-between w-screen">
        <View className="flex flex-col">
          <View className="box-border flex flex-row items-center w-screen px-8 h-30 bg-F1C85D33">
            <SvgImage name="svg_goods_cart_tips" className="w-10 h-10" />
            <View className="ml-3 font-medium text-10 text-FFA940">
              本期同个店铺的物鱼宝商品与非物鱼宝商品暂时不支持一起结算，敬请谅解。
            </View>
          </View>
          <SFListView
            list={list}
            loaded={loaded}
            topHeight={114}
            emptyImage="svg_empty-shopping-cart"
            emptyText="暂无商品"
            onRefresh={loadData}
            refreshing={refreshing}
            renderItem={renderItem}
          />
        </View>
        <View className="flex flex-row justify-end px-16 bg-white h-84 pt-9 divider-top-F6">
          <Text className="text-10 text-2C2A2D mt-18 mr-15">
            已选 {skuCount} 件，合计{' '}
            <Text className="font-semibold text-black text-14">¥ {totalAmount}</Text>
          </Text>
          <SFButton
            size="large"
            type="black"
            className="w-80"
            width="none"
            disabled={skuCount === 0}
            onClick={handleCartPay}
          >
            结算
          </SFButton>
        </View>
      </View>
      <BuyPanel
        initCount={currentCartItem?.buyCount}
        initCurrent={panelCurrentIndex}
        panelType={panelType}
        detail={detail}
        hideBuyPanel={() => setPanelType('none')}
        onAddCart={onCartSpecChange}
      />
    </SFLayout>
  );
}
