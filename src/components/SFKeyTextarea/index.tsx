/*
 * @Author: bruce
 * @Date: 2024-09-26 20:14:38
 * @FilePath: /seek-fish-taro/src/components/SFKeyTextarea/index.tsx
 * @Description:
 */
import React from 'react';
import { View, Image, Text, Input } from '@tarojs/components';
import classNames from 'classnames';
import { isRN, isWeapp } from '@/utils/platform';
import Textarea from '@/components/base/Textarea';

interface IKeyInputProps {
  title: string;
  placeholder?: string;
  fontMedium?: boolean;
  value: string;
  type?: 'textarea' | 'text';
  onChange: (value: string) => void;
}

const _KeyInput: React.FC<IKeyInputProps> = ({
  title,
  placeholder,
  value,
  fontMedium,
  onChange,
}) => {
  return (
    <View className="relative flex flex-row self-stretch justify-start h-auto items-top mt-21">
      <View
        className={classNames('mr-10 shrink-0 flex flex-col justify-center', {
          'h-24 leading-14': isRN,
          'h-14': isWeapp,
        })}
      >
        <Text
          className={classNames('text-14 text-2C2A2D', {
            'font-semibold': !fontMedium,
            'font-medium': fontMedium,
          })}
        >
          {title}
        </Text>
      </View>
      <View className="relative w-0 grow h-65">
        <Textarea
          value={value}
          onInput={onChange}
          placeholder={placeholder}
          placeholderTextColor="#BDBDBD"
          confirmType="done"
        />
      </View>
    </View>
  );
};

const KeyTextarea = React.memo(_KeyInput);

export default KeyTextarea;
