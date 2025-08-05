/*
 * @Author: bruce
 * @Date: 2024-11-18 18:01:24
 * @FilePath: /seek-fish-taro/src/components/SFOrderKeyValueItem/index.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import { View, Text } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';
import { getIntAndDecimal } from '@/utils/tools';
import Taro from '@tarojs/taro';

interface IKeyValueItem {
  title: string;
  subTitle?: string;
  value?: string | number;
  className?: string;
  showSymbol?: boolean;
  showCopy?: boolean;
  showRightArrow?: boolean;
  isValueType?: string;
  orderNo?: string;
  showMinus?: boolean;
}

const SFOrderKeyValueItem: React.FC<IKeyValueItem> = ({
  title,
  subTitle,
  value,
  className = 'mb-12',
  showSymbol = false,
  showCopy = false,
  showRightArrow = false,
  showMinus = false,
  isValueType = 'number',
  orderNo = '',
}) => {
  const valueClass = classNames(
    'flex flex-row items-center justify-end  text-12 text-000',
    showSymbol ? 'font-normal' : 'font-normal',
  );

  const isNumber = typeof value === 'number';

  const copyText = (str: string) => {
    if (!str) return;
    Taro.setClipboardData({
      data: str, //要被复制的内容
      success: () => {
        //复制成功的回调函数
      },
    });
  };

  return (
    <View className={classNames('flex flex-row items-center justify-between pb-12 box-border')}>
      <View className="flex flex-row items-center">
        <Text className="text-000 text-12">{title}</Text>
        {subTitle && <Text className="ml-4 text-6A6A6A text-10">{subTitle}</Text>}
      </View>

      <View className={valueClass}>
        {showMinus && <Text className="mr-4">-</Text>}
        {showSymbol && <Text className="mr-4">¥</Text>}
        {isValueType !== 'number' && (
          <View className="flex flex-row items-end">
            <Text className="text-black text-12">{value}</Text>
          </View>
        )}
        {isValueType === 'number' && (
          <View className="flex flex-row items-end">
            <Text className="text-black text-12">{getIntAndDecimal(value)[0]}</Text>
            <Text className="text-black text-10">{getIntAndDecimal(value)[1]}</Text>
          </View>
        )}
        {showCopy && (
          <View className="w-12 h-12 ml-4" onClick={() => copyText(orderNo)}>
            <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#6A6A6A" />
          </View>
        )}
        {showRightArrow && <SvgImage name="svg_right-arrow" className="w-6 h-12 ml-4" />}
      </View>
    </View>
  );
};

export default React.memo(SFOrderKeyValueItem);
