import React from 'react';
import { View, Image, Text } from '@tarojs/components';
import type { IGlobalComponent } from '@/types/global';
import classNames from 'classnames';
import { hoverOpacity } from '@/style/tools';
import { isWeapp } from '@/utils/platform';
import { showError } from '@/utils/toast';

interface IInputNumberProps extends IGlobalComponent {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  min?: number;
  step?: number;
  size?: number;
}

const InputNumber: React.FC<IInputNumberProps> = ({
  className,
  style,
  value,
  onChange,
  max = Number.MAX_SAFE_INTEGER,
  min = 0,
  step = 1,
  size = 24,
}) => {
  const rootClass = classNames('flex flex-row items-center', className);

  const handleAddClick = (e: any) => {
    if (isWeapp) e.stopPropagation();
    if (value < max) {
      onChange(value + step);
    } else {
      showError('已达最大值');
    }
  };

  const handleSubClick = (e: any) => {
    if (isWeapp) e.stopPropagation();
    if (value > min) {
      onChange(value - step);
    } else {
      showError('不能再减少了');
    }
  };

  return (
    <View className={rootClass} style={style}>
      <View
        {...hoverOpacity}
        className="bg-F5F5F5 flex items-center justify-center shrink-0 text-14 text-black font-semibold"
        style={{ width: size, height: size }}
        onClick={handleSubClick}
      >
        -
      </View>
      <View
        className="bg-F5F5F5 flex items-center justify-center mx-1 "
        style={{ minWidth: size, height: size }}
      >
        <Text className="text-14 text-black font-medium mx-4">{value}</Text>
      </View>
      <View
        {...hoverOpacity}
        className="bg-F5F5F5 flex items-center justify-center shrink-0 text-14 text-black font-semibold"
        style={{ width: size, height: size }}
        onClick={handleAddClick}
      >
        +
      </View>
    </View>
  );
};

export default React.memo(InputNumber);
