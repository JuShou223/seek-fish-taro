/*
 * @Author: bruce
 * @Date: 2024-08-28 08:41:54
 * @FilePath: /seek-fish-taro/src/pages/user/components/InputItem.tsx
 * @Description:
 */
import { View, Text, ScrollView, Image, Input, InputProps } from '@tarojs/components';
import React, { useEffect, useState } from 'react';

interface IInputItemProps extends InputProps {
  label: string;
  value: string;
  placeholder: string;
  isRequired?: boolean;
  inputType?: any;
  onConfirm?: any;
  onBlur?: any;
}

const InputItem: React.FC<IInputItemProps> = ({
  label,
  value,
  placeholder,
  isRequired = false,
  inputType = 'text',
  onConfirm,
  onBlur,
  ...props
}) => {
  const [localVal, setLocalVal] = useState('');

  const handleConfirm = () => {
    onConfirm && onConfirm(localVal);
  };

  const handleBlur = () => {
    onBlur && onBlur(localVal);
  };

  useEffect(() => {
    setLocalVal(value);
  }, [value]);

  return (
    <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
      <View className="flex flex-row ">
        <Text className="font-medium text-2C2A2D text-14">{label}</Text>
        {isRequired && <Text className="font-medium text-FF4848 text-16">*</Text>}
      </View>
      {/* onConfirm事件首次无法传值 */}
      <Input
        value={localVal}
        type={inputType}
        placeholder={placeholder}
        className="h-full ml-auto text-right h-36 text-14"
        style={{ minWidth: 240 }}
        onInput={e => {
          const val = e.detail.value;
          setLocalVal(val);
          return val;
        }}
        onConfirm={handleConfirm}
        onBlur={handleBlur}
        {...props}
      />
    </View>
  );
};

export default React.memo(InputItem);
