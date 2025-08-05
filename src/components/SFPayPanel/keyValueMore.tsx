import { View, Text, Image } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';
import SvgImage from '@/components/base/SvgImage';

const KeyValueMore: React.FC<{
  className?: string;
  style?: any;
  title: string;
  info?: string;
  value?: string;
  valueColor?: string;
  onClick?: () => void;
}> = ({ valueColor = '#2C2A2D', title, info, value, onClick, className, style }) => {
  return (
    <View className={classNames('flex flex-row justify-between', className)} style={style}>
      <View className="flex flex-row items-center">
        <Text className="text-14 text-2C2A2D">{title}</Text>
        {info && <Text className="ml-4 text-10 text-979797">{info}</Text>}
      </View>
      <View className="flex flex-row items-center">
        <Text className="font-semibold text-14" style={{ color: valueColor }}>
          {value}
        </Text>
        {onClick && (
          <View className="ml-4">
            <SvgImage name="svg_right-arrow" className="h-12 w-7" />
          </View>
        )}
      </View>
    </View>
  );
};

export default React.memo(KeyValueMore);
