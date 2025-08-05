import React, { useEffect, useRef, useState } from 'react';
import { View, Textarea, Text, Button, Image, Input } from '@tarojs/components';
import type { BaseEventOrig, InputProps, TextareaProps } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import SFKeyValue from '@/components/SFKeyValue';
import { pix2px } from '@/utils/screen';

interface ISFKeyInput extends IGlobalComponent {
  title: string;
  placeholder?: string;
  value: string;
  onInput: (value: string, valueKey?: string) => void;
  valueKey?: string;
  required?: boolean;
  maxLength?: number;
  size?: 'normal' | 'large';
  type?: keyof InputProps.Type;
}

const SFKeyInput: React.FC<ISFKeyInput> = ({
  title,
  placeholder = '请输入',
  value,
  valueKey,
  onInput,
  required,
  maxLength = 127,
  size = 'large',
  type = 'text',
  className,
  style,
  rightWidth,
}) => {
  return (
    <SFKeyValue title={title} required={required} size={size} className={className} style={style}>
      <Input
        placeholder={placeholder}
        className={classNames('text-14 text-2C2A2D ml-auto text-right', {
          'h-48': size === 'large',
          'h-32': size === 'normal',
        })}
        style={{
          width: rightWidth
            ? typeof rightWidth === 'number'
              ? pix2px(rightWidth) + 'px'
              : rightWidth
            : '',
        }}
        maxlength={maxLength}
        value={value}
        placeholderClass="text-14 text-BDBDBD"
        placeholderStyle="color: #BDBDBD"
        onInput={e => {
          const _value = e.detail.value;
          onInput(_value, valueKey);
          return _value;
        }}
        type={type}
      />
    </SFKeyValue>
  );
};

export default React.memo(SFKeyInput);
