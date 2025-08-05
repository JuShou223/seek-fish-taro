import React, { useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import { IOrderGoods } from '@/store/order';
import SFImage from '@/components/SFImage';
import InputNumber from '../base/InputNumber';

interface ISFGoodsRowItemProps extends IGlobalComponent {
  goods?: IOrderGoods; // 商品数据
  showBuyCount?: boolean; //是否展示购买数量
  showSpecName?: boolean;
  onCountChange?: (count: number) => void;
}

const SFGoodsRowItem: React.FC<ISFGoodsRowItemProps> = ({
  goods,
  className,
  style,
  showBuyCount = true,
  showSpecName = true,
  onCountChange,
}) => {
  const rootClass = classNames('flex flex-row h-94 bg-white w-343', className);

  const handleCountChange = useCallback(
    (value: number) => {
      onCountChange?.(value);
    },
    [goods],
  );

  if (!goods) {
    return null;
  }

  return (
    <View key={goods.spuId} className={rootClass} style={style}>
      <View className="w-64 h-64 overflow-hidden border border-solid rounded-4 border-F9F9F9 shrink-0">
        <SFImage src={goods.spuImageUrl} className="w-64 h-64 rounded-4" cdnWidth={64} />
      </View>
      <View className="flex flex-col justify-between ml-12 h-94 w-270">
        <View className="flex flex-col">
          <Text className="font-semibold text-black text-15">{goods.brandEnName}</Text>
          <Text numberOfLines={1} className="mt-5 text-12 text-2C2A2D ellipsis-single-line">
            {goods.brandName} {goods.goodsName}
          </Text>
          {showSpecName && <View className="text-12 text-2C2A2D">{goods.specName}</View>}
        </View>
        <View className="flex flex-row items-center justify-between">
          <Text className="font-semibold text-FF4848 text-14">¥ {goods.pubPrice}</Text>
          {showBuyCount && (
            <InputNumber value={goods.buyCount} onChange={handleCountChange} min={1} />
          )}
        </View>
      </View>
    </View>
  );
};

export default React.memo(SFGoodsRowItem);
