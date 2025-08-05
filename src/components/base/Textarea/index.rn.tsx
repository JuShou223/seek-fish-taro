import Taro from '@tarojs/taro';
import React from 'react';
import { NativeSyntheticEvent, TextInput, TextInputKeyPressEventData } from 'react-native';

import type { ITextareaProps } from './type';

const Textarea: React.FC<ITextareaProps> = ({
  className,
  style = {},
  value,
  onInput,
  confirmType,
  maxLength,
  placeholder,
  placeholderTextColor,
  blurOnSubmit = true,
  disabled,
}) => {
  const onChangeText = (text: string) => {
    onInput?.(text);
    // return text;
  };

  const onKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    const key = e.nativeEvent.key;
    if (confirmType === 'done') {
      if (key === 'Enter') {
        // 隐藏键盘
        Taro.hideKeyboard();
      }
    }
  };

  return (
    <TextInput
      value={value}
      style={{ textAlignVertical: 'top', ...style }}
      multiline
      onChangeText={onChangeText}
      placeholder={placeholder}
      maxLength={maxLength}
      returnKeyType={confirmType}
      placeholderTextColor={placeholderTextColor}
      underlineColorAndroid="transparent"
      onKeyPress={onKeyPress}
      blurOnSubmit={blurOnSubmit}
      editable={!disabled}
    />
  );
};

export default React.memo(Textarea);
