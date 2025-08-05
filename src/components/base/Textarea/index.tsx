import React from 'react';
import { Textarea as TaroTextarea } from '@tarojs/components';

import type { ITextareaProps } from './type';

const Textarea: React.FC<ITextareaProps> = ({
  className,
  style,
  value,
  onInput,
  placeholderTextColor,
  ...other
}) => {
  return (
    <TaroTextarea
      className={className}
      style={style}
      value={value}
      placeholderStyle={`color: ${placeholderTextColor}`}
      onInput={e => {
        onInput?.(e.detail.value);
        return e.detail.value;
      }}
      {...other}
    />
  );
};

export default React.memo(Textarea);
