/*
 * @Author: bruce
 * @Date: 2024-08-28 08:41:54
 * @FilePath: /seek-fish-taro/src/pages/user/components/BottomButton.tsx
 * @Description:
 */
import { View } from '@tarojs/components';
import React, { useState } from 'react';
import classNames from 'classnames';
import { bottomSafeArea } from '@/utils/screen';

interface IBottomButtonProps {
  disabled?: boolean;
  btnText: string;
  onConfirm: any;
}

const BottomButton: React.FC<IBottomButtonProps> = ({ disabled, btnText, onConfirm }) => {
  const handleConfim = () => {
    if (disabled) return;
    onConfirm();
  };

  const btnClass = classNames(
    'w-full flex flex-row items-center justify-center font-medium text-white  text-16 h-54 rounded-4',
    disabled ? 'bg-D7D7D7' : 'bg-black',
  );

  return (
    <View
      className="box-border flex flex-row items-center justify-center w-full pt-20"
      onClick={handleConfim}
    >
      <View className={btnClass}>{btnText}</View>
    </View>
  );
};

export default React.memo(BottomButton);
