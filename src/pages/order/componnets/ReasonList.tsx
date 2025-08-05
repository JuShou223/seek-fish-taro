/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/ReasonList.tsx
 * @Description: 取消订单与退款原因列表
 */
import React, { useEffect, useState } from 'react';
import SvgImage from '@/components/base/SvgImage';
import { View, Text, Image } from '@tarojs/components';
import type { IEnumItem } from '../types/index';

interface INewEnumItem extends IEnumItem {
  selected: boolean;
}

interface IReasonListProps {
  list: IEnumItem[];
  onConfirm?: any;
}

const ReasonList: React.FC<IReasonListProps> = ({ list, onConfirm }) => {
  const selectReason = (item: INewEnumItem, index: number, e: any) => {
    e.stopPropagation?.();
    onConfirm(item);
  };

  return (
    <>
      {list.length > 0 &&
        list.map((item: any, index) => {
          return (
            <View
              key={item.code}
              className="flex flex-row items-center justify-between h-48 border-b-1px"
              onClick={e => selectReason(item, index, e)}
            >
              <Text className="font-medium text-2C2A2D text-14">{item.message}</Text>
              <View>
                <View className="w-16 h-16 rounded-full">
                  {item.selected && (
                    <View className="w-16 h-16 rounded-full">
                      <SvgImage name="svg_selected-round" className="w-16 h-16" />
                    </View>
                  )}
                  {!item.selected && (
                    <View className="box-border w-16 h-16 border border-solid rounded-full border-D7D7D7" />
                  )}
                </View>
              </View>
            </View>
          );
        })}
    </>
  );
};

export default React.memo(ReasonList);
