import Checkbox from '@/components/base/Checkbox';
import SFImage from '@/components/SFImage';
import { IBrand } from '@/pages/goods/category/types';
import CartGoodsRow from '@/pages/goods/shoppingcart/components/CartGoodsRow';
import { ICartItem, ICartStoreItem } from '@/store/cart';
import { hoverWhite } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback, useMemo } from 'react';

interface ICartStoreRowProps {
  info: ICartStoreItem;
  onRemove: (id: string) => void;
  onCheckedChange: (checked: boolean, ids: string[]) => void;
  onSpecChange: (item: ICartItem) => void;
  disabled: boolean;
}

const CartStoreRow: React.FC<ICartStoreRowProps> = ({
  info,
  onRemove,
  onCheckedChange,
  disabled,
  onSpecChange,
}) => {
  const list = useMemo(() => {
    return info.cartItemList.sort((a, b) => a.state - b.state);
  }, [info.cartItemList]);

  const handleCheckedChange = useCallback((checked: boolean, id: string) => {
    onCheckedChange(checked, [id]);
  }, []);

  const handleAllCheckedChange = useCallback(
    (checked: boolean) => {
      const ids = info.cartItemList.filter(item => item.state === 1).map(item => item.id);
      onCheckedChange(checked, ids);
    },
    [info],
  );

  const isAllChecked = useMemo(() => {
    return info.cartItemList.filter(item => item.state === 1).every(item => item.selected);
  }, [info.cartItemList]);

  const isAllDown = useMemo(() => {
    return info.cartItemList.every(item => item.state !== 1);
  }, [info.cartItemList]);

  const renderStoreRow = () => {
    return (
      <View className="flex flex-row items-center px-16 box-border">
        <Checkbox
          checked={isAllChecked}
          onChange={handleAllCheckedChange}
          disabled={disabled || isAllDown}
        />
        <SFImage className="w-24 h-24 rounded-full ml-10" src={info.storeLogo} cdnWidth={24} />
        <View className="text-14 text-2C2A2D font-medium ml-10">{info.storeName}</View>
      </View>
    );
  };

  return (
    <View key={'store_' + info.storeId} className="flex flex-col w-screen box-border pt-16">
      {renderStoreRow()}
      {/* {info.cartItemList.map(item => ( */}
      {list.map(item => (
        <CartGoodsRow
          disabled={disabled}
          key={'goods_' + item.skuId}
          item={item}
          onRemove={onRemove}
          supportWy={info.supportWy}
          onCheckedChange={handleCheckedChange}
          onSpecChange={onSpecChange}
        />
      ))}
    </View>
  );
};

export default React.memo(CartStoreRow);
