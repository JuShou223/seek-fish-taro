/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/CancelReasonPopup.tsx
 * @Description: 取消弹窗
 */
import React, { useEffect, useMemo, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SFInput from '@/components/SFInput';

interface IChangeInputPopupProps {
  value: string;
  show: boolean;
  onConfirm?: any;
  onClose?: any;
}

const CancelReasonPopup: React.FC<IChangeInputPopupProps> = ({
  show = false,
  value,
  onConfirm,
  onClose,
}) => {
  const [innerVal, setInnerVal] = useState<string>('');

  const inputChange = (e: any) => {
    setInnerVal(e.detail.value);
  };
  useEffect(() => {
    if (show) {
      setInnerVal(value);
    }
  }, [show]);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(480, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const handleConfim = () => {
    // 校验重复 - todo
    onConfirm(innerVal);
  };
  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View
        style={{ paddingBottom: `${bottomSafeArea() || px2pix(20)}px` }}
        className="box-border w-full h-full px-12 pt-12 flex flex-col"
      >
        <View className="flex flex-row items-center justify-center w-full h-48 mb-12">
          <Text className="w-full font-semibold text-center text-2C2A2D text-20">设置店铺名称</Text>
        </View>
        <View style={{ flex: 1 }}>
          <SFInput
            type="text"
            placeholder="请输入店铺名称"
            value={innerVal}
            onInput={inputChange}
          ></SFInput>
        </View>

        <View
          className="flex flex-row items-center justify-center w-full mt-12 h-54 bg-2C2A2D"
          onClick={() => handleConfim()}
        >
          <Text className="flex flex-row items-center justify-center font-medium text-center text-white text-20 rounded-4">
            确定
          </Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(CancelReasonPopup);
