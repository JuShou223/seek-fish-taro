/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/LogisticsStep.tsx
 * @Description: 物流足迹
 */
import React, { useEffect, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import classNames from 'classnames';
import type { INodeListItem } from '@/pages/order/types/index';
import SvgImage from '@/components/base/SvgImage';
import LogisticsStepItem from './LogisticsStepItem';

interface ILogisticsStepProp {
  list: INodeListItem[];
  moreText?: string;
  upText?: string;
  className?: string;
  numClass?: string;
  limitPhone?: boolean;
  numIndex?: number;
  fullExpand?: boolean;
  noPadding?: boolean;
}

const LogisticsStep: React.FC<ILogisticsStepProp> = ({
  list,
  moreText,
  upText,
  className,
  numClass,
  limitPhone,
  numIndex,
  fullExpand = false,
  noPadding,
}) => {
  const [curIndex, setCurIndex] = useState(2);
  const [isOpend, setIsOpend] = useState(false);

  const changeOpenStatus = () => {
    setIsOpend(!isOpend);
  };

  const rootClass = classNames(
    'box-border relative w-full px-8 py-12 bg-F3F5F7',
    fullExpand
      ? 'h-auto overflow-visible'
      : isOpend
        ? 'h-auto overflow-visible'
        : 'h-104 overflow-hidden',
    className,
  );

  const renderMoreBtn = () => {
    return (
      <View
        className="flex flex-row items-center justify-center w-full h-25 bg-F3F5F7"
        onClick={changeOpenStatus}
      >
        {!isOpend && (
          <View className="flex flex-row items-center">
            <Text className="mr-8 text-6A6A6A text-12">{moreText}</Text>
            <SvgImage name="svg_refund_open-more" className="h-10 w-11" />
          </View>
        )}
        {isOpend && (
          <View className="flex flex-row items-center">
            <Text className="mr-8 text-6A6A6A text-12">{upText}</Text>
            <SvgImage name="svg_refund_up" className="h-11 w-11" />
          </View>
        )}
      </View>
    );
  };

  return (
    <>
      <View className={rootClass}>
        {list?.length > 0 &&
          list.map((item, index) => {
            return (
              <LogisticsStepItem
                key={index}
                item={item}
                index={index}
                numClass={numClass}
                limitPhone={limitPhone}
                numIndex={numIndex}
                noPadding
              />
            );
          })}
      </View>
      {list?.length > 1 && upText && renderMoreBtn()}
    </>
  );
};

export default React.memo(LogisticsStep);
