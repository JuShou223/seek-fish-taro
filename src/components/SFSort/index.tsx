/*
 * @Author: bruce
 * @Date: 2024-08-25 22:27:53
 * @FilePath: /seek-fish-taro/src/components/SFSort/index.tsx
 * @Description:
 */
import React, { useEffect, useMemo, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import SvgImage from '@/components/base/SvgImage';

interface ISortItem {
  title: string;
  showSort: boolean;
}

interface IInnerSortItem {
  title: string;
  active: boolean;
  direction: 'down' | 'up' | 'none';
}

export interface ISort extends IGlobalComponent {
  list: ISortItem[];
  initActive?: number;
  onChange?: (index: number, direction: 'up' | 'down' | 'none') => void;
}

const SFSort: React.FC<ISort> = ({ list, initActive = 0, onChange, className, style }) => {
  const [listData, setListData] = useState<IInnerSortItem[]>(
    list.map((item, index) => {
      return {
        active: index === initActive ? true : false,
        title: item.title,
        direction: item.showSort ? 'down' : 'none',
      };
    }),
  );

  const handleClick = (index: number, item: IInnerSortItem) => {
    let _list = [...listData];
    if (item.active) {
      // 更新方向
      if (item.direction === 'none') {
        return;
      }
      item.direction = item.direction === 'up' ? 'down' : 'up';
    } else {
      _list = _list.map(_item => ({ ..._item, active: false }));
      item.active = true;
    }
    _list[index] = item;
    setListData(_list);
    onChange?.(index, item.direction);
  };

  const componentClass = classNames(
    'w-full flex flex-row items-center px-12 h-36 shrink-0',
    className,
  );
  return (
    <View className={componentClass} style={style}>
      {listData.map((item, index) => (
        <View
          key={index}
          className="flex flex-row items-center pr-24 tap"
          hoverStyle={{ opacity: 0.7 }}
          onClick={() => handleClick(index, item)}
        >
          <View
            className={classNames(item.active ? 'text-16 font-semibold' : 'text-14', 'text-2C2A2D')}
          >
            {item.title}
          </View>
          {item.direction !== 'none' && (
            <View className="w-10 ml-4 h-15">
              <SvgImage
                name={
                  item.active
                    ? item.direction === 'up'
                      ? 'svg_sort-up'
                      : 'svg_sort-down'
                    : 'svg_sort-normal'
                }
                className="w-10 h-15"
              />
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

export default React.memo(SFSort);
