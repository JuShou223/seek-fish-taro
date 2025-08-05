import { IGlobalComponent } from '@/types/global';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

const Block: React.FC<IGlobalComponent> = React.memo(({ className, style, children }) => {
  return (
    <View
      className={classNames('bg-white flex flex-col self-stretch rounded-4 px-8 py-12', className)}
      style={style}
    >
      {children}
    </View>
  );
});

export default Block;
