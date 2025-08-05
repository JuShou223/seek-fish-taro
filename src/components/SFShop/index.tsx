import React from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import SvgImage from '@/components/base/SvgImage';
import { IShopInfo } from '@/types/goods';
import SFImage from '@/components/SFImage';
import { showHoverOpacity } from '@/style/tools';

interface ISFShop extends IGlobalComponent {
  shop?: IShopInfo;
  type: 'big' | 'normal' | 'small';
  clickable?: boolean;
  onClick?: () => void;
}

const SFShop: React.FC<ISFShop> = ({
  shop,
  type = 'normal',
  clickable = false,
  onClick,
  className,
  style,
}) => {
  const rootClass = classNames('w-full box-border', className);

  const renderTypeBig = () => {
    return (
      <View
        className={classNames('flex flex-row items-center bg-0000004D h-100 px-16 box-border', {
          tap: clickable,
        })}
        hoverStyle={clickable && { opacity: 0.7 }}
        onClick={onClick}
      >
        <View className="w-65 h-65 rounded-4 overflow-hidden flex items-center justify-center">
          <SFImage className="w-65 rounded-4" src={shop?.storeLogo} cdnWidth={65} mode="widthFix" />
        </View>
        <View className="ml-9 flex flex-col">
          <View className="flex flex-row items-center">
            <View className="text-24 font-semibold text-white fish-text-shadow mr-10">
              {shop?.storeName}
            </View>
            {shop?.wyStrictFlag === 'Y' && <SvgImage name="svg_user_tag" className="w-61 h-14" />}
          </View>
          <Text className="text-12 text-white mt-7">在售商品 {shop?.saleQuantity}</Text>
        </View>
      </View>
    );
  };

  const renderTypeNormal = () => {
    return (
      <View
        className={classNames('flex flex-row items-center bg-white px-16 py-12')}
        {...showHoverOpacity(clickable)}
        onClick={onClick}
      >
        <View className="w-40 h-40 overflow-hidden flex items-center justify-center">
          <SFImage className="w-40" src={shop?.storeLogo} cdnWidth={40} mode="widthFix" />
        </View>
        <View className="flex flex-col h-42 justify-between ml-8 grow">
          <View className="flex flex-row items-center">
            <View className="text-2C2A2D text-14 font-semibold mr-10">{shop?.storeName}</View>
            {shop?.wyStrictFlag === 'Y' && <SvgImage name="svg_user_tag" className="w-61 h-14" />}
          </View>
          <Text className="text-2C2A2D text-10 mb-5">{shop?.saleQuantity}款在售</Text>
        </View>
        {clickable && <SvgImage name="svg_right-arrow" className="w-6 h-12" />}
      </View>
    );
  };

  const renderTypeSmall = () => {
    return (
      <View className="flex flex-row items-center h-40 bg-F9F9F9">
        <View className="w-24 h-24 rounded-4 border border-solid border-F9F9F9 overflow-hidden flex items-center justify-center">
          <SFImage className="w-24" src={shop?.storeLogo} cdnWidth={24} mode="widthFix" />
        </View>

        <View className="text-14 text-2C2A2D font-semibold mx-10">{shop?.storeName}</View>
        {shop?.wyStrictFlag === 'Y' && <SvgImage name="svg_user_tag" className="w-61 h-14" />}
      </View>
    );
  };

  return (
    <View className={rootClass} style={style}>
      {type === 'big' && renderTypeBig()}
      {type === 'normal' && renderTypeNormal()}
      {type === 'small' && renderTypeSmall()}
    </View>
  );
};

export default React.memo(SFShop);
