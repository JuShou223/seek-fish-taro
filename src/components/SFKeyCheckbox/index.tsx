import React, { useEffect, useRef, useState } from 'react';
import { View, Textarea, Text, Button, Image, Input } from '@tarojs/components';
import { hoverOpacity, showHoverOpacity } from '@/style/tools';

import type { IGlobalComponent } from '@/types/global';
import SFKeyValue from '@/components/SFKeyValue';
import Checkbox from '@/components/base/Checkbox';

interface ISFKeyCheckbox extends IGlobalComponent {
  title: string;
  valueKey?: string;
  checked: boolean;
  checkedString?: string;
  onChange: (checked: boolean | string, valueKey?: string) => void;
  trueValue?: string | boolean;
  falseValue?: string | boolean;
}

const SFKeyCheckbox: React.FC<ISFKeyCheckbox> = ({
  title,
  checked,
  onChange,
  valueKey,
  checkedString,
  trueValue = true,
  falseValue = false,
}) => {
  const _onChange = () => {
    onChange(checked ? falseValue : trueValue, valueKey);
  };

  return (
    <SFKeyValue title={title}>
      <View className="flex flex-row items-center h-48" {...hoverOpacity} onClick={_onChange}>
        <Checkbox checked={checked} onChange={_onChange} />
        <Text className="text-14 text-2C2A2D font-medium ml-4">{checkedString}</Text>
      </View>
    </SFKeyValue>
  );
};

export default React.memo(SFKeyCheckbox);
