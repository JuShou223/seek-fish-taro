import { IGlobalComponent } from '@/types/global';
import { Text, View } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

const Title: React.FC<IGlobalComponent> = React.memo(
  ({ className, style, children, required = true }) => {
    return (
      <Text className={classNames('text-14 text-2C2A2D font-medium', className)} style={style}>
        {children}
        {required && <Text className="text-FF4848">*</Text>}
      </Text>
    );
  },
);
export default Title;
