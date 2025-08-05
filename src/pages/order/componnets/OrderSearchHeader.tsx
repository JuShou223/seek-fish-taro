/*
 * @Author: bruce
 * @Date: 2024-10-17 10:02:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/OrderSearchHeader.tsx
 * @Description:
 */
/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/OrderSearchHeader.tsx
 * @Description: 单个物流足迹
 */
import Taro from '@tarojs/taro';
import React, { useState } from 'react';
import { View, Text, Image, Input } from '@tarojs/components';
import { navigateTo, navigateBack } from '@/utils/router';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';

const OrderSearchHeader: React.FC<any> = ({
  onSearch,
  placeholder,
  showBackIcon = true,
  showRightIcon = true,
}) => {
  const [searchValue, setSearchValue] = useState('');

  const handleSearchClick = () => {
    Taro.hideKeyboard();
    onSearch(searchValue);
  };

  return (
    <View className="box-border flex flex-row items-center justify-between w-full px-16 py-12 bg-white">
      {showBackIcon && (
        <View className="flex flex-row items-center w-40" onClick={() => navigateBack()}>
          <SvgImage name="svg_back-small" className="h-16 w-11" />
        </View>
      )}
      <View
        className={classNames(
          'h-36 box-border bg-F6F6F6 border border-solid border-E8E8E8 flex flex-row items-center px-12 rounded-4',
        )}
        style={{ flex: 1 }}
      >
        <SvgImage name="svg_search-gray" className="w-18 h-18" />
        <Input
          className="font-medium text-black ml-13 text-16 grow"
          type="text"
          placeholder={placeholder}
          value={searchValue}
          adjustPosition
          onInput={e => {
            const value = e.detail.value;
            setSearchValue(value);
            return value;
          }}
          confirmType="search"
          onConfirm={() => handleSearchClick()}
        />
      </View>
      {showRightIcon && (
        <View
          className="flex flex-row items-center justify-end w-40 "
          onClick={() => handleSearchClick()}
        >
          <Text className="text-black text-14">搜索</Text>
        </View>
      )}
    </View>
  );
};

export default React.memo(OrderSearchHeader);
