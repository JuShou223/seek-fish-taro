/*
 * @Author: bruce
 * @Date: 2025-01-20 21:11:00
 * @FilePath: /seek-fish-taro/src/components/SFSearch/index.tsx
 * @Description:
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button, Input } from '@tarojs/components';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';
import { waitDebounce } from '@/utils/lodash';

import type { IGlobalComponent } from '@/types/global';

export interface ISFSearchProps extends IGlobalComponent {
  initValue?: string;
  placeholder?: string;
  onSearch?: (value: string) => void;
  onChange?: (value: string) => void;
}

const SFSearch: React.FC<ISFSearchProps> = ({
  initValue = '',
  placeholder,
  onSearch,
  onChange,
  className,
  style,
}) => {
  const _initValue = useRef(initValue);
  const [searchValue, setSearchValue] = useState(initValue);

  useEffect(() => {
    if (initValue !== _initValue.current) {
      // setSearchValue(initValue);
      _initValue.current = initValue;
      setSearchValue(initValue);
    }
  }, [initValue]);

  useEffect(() => {
    onChange?.(searchValue);
  }, [searchValue]);

  const handleInputSearch = useCallback(waitDebounce(onSearch, 500), [onSearch]);

  const rootClass = classNames(
    'h-36 w-auto bg-F6F6F6',
    'box-border border border-solid border-E8E8E8',
    'flex flex-row items-center',
    'px-12 rounded-4',
    className,
  );

  return (
    <View className={rootClass} style={style}>
      <SvgImage name="svg_search-gray" className="w-18 h-18" />
      <Input
        className="font-medium text-black ml-13 text-16 grow"
        type="text"
        value={searchValue}
        placeholder={placeholder}
        placeholderClass="text-BDBDBD"
        placeholderTextColor="#BDBDBD"
        onInput={e => {
          setSearchValue(e.detail.value);
          handleInputSearch(e.detail.value);
          return e.detail.value;
        }}
        confirmType="search"
        onConfirm={() => onSearch?.(searchValue)}
      />
    </View>
  );
};

export default React.memo(SFSearch);
