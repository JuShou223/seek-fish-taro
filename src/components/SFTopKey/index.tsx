import React from 'react';
import { View, Image, Text, Button, Input, InputProps } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';

interface ITopKeyProps extends IGlobalComponent {
  text?: string;
  required?: boolean;
  children?: React.ReactNode;
  rightText?: string;
  onRightClick?: () => void;
}

const SFTopKey: React.FC<ITopKeyProps> = ({
  text,
  required,
  rightText,
  onRightClick,
  children,
  className,
  style,
}) => {
  const containerClass = classNames('flex flex-col', className);

  return (
    <View className={containerClass} style={style}>
      {(text || rightText) && (
        <View className="flex flex-row justify-between items-center mb-12">
          <View className="flex flex-row items-center">
            {text && [
              <View key="stk-2" className="text-2C2A2D text-16 font-medium">
                {text}
              </View>,
              required && (
                <View key="stk-1" className="text-FF4848 text-16 font-medium">
                  *
                </View>
              ),
            ]}
          </View>
          <View>
            {rightText && (
              <Text onClick={onRightClick} className="text-007AFF text-12">
                {rightText}
              </Text>
            )}
          </View>
        </View>
      )}
      {children}
    </View>
  );
};

export default SFTopKey;
