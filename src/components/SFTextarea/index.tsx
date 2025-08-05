import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import Textarea from '@/components/base/Textarea';

interface ISFTextarea extends IGlobalComponent {
  placeholder?: string;
  maxlength?: number;
  value?: string;
  count?: boolean; // 显示字数
  onChange?: (value: string) => void;
  disabled?: boolean;
}

const SFTextarea: React.FC<ISFTextarea> = ({
  value = '',
  placeholder,
  maxlength = 180,
  count = false,
  onChange,
  textClassName,
  className,
  disabled,
  style,
}) => {
  const [_value, setValue] = useState(value);
  useEffect(() => {
    if (value !== _value) {
      console.log('🚀 ~ useEffect ~ value:', value);
      setValue(value);
    }
  }, [value]);

  const _onChange = (str: string) => {
    setValue(str);
    onChange?.(str);
    return str;
  };

  return (
    <View className={classNames('relative', className)} style={style}>
      <Textarea
        className={classNames(textClassName)}
        placeholder={placeholder}
        placeholderTextColor="#BDBDBD"
        value={_value}
        maxlength={maxlength}
        disabled={disabled}
        onInput={_onChange}
      />
      {count && (
        <Text className="absolute right-3 bottom-3 text-BDBDBD text-14">
          {_value.length}/{maxlength}
        </Text>
      )}
    </View>
  );
};

export default React.memo(SFTextarea);
