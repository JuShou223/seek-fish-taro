/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/LogisticsComPopup.tsx
 * @Description: 取消弹窗
 */
import React, { useEffect, useMemo, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import { bottomSafeArea, pix2px, px2pix } from '@/utils/screen';
import { isRN } from '@/utils/platform';

interface ICompanyPopupProps {
  list: { code: string; message: string }[];
  show: boolean;
  onConfirm?: any;
  onClose?: any;
}

const LogisticsComPopup: React.FC<ICompanyPopupProps> = ({
  show = false,
  list,
  onConfirm,
  onClose,
}) => {
  const handleConfirm = (item: { code: string; message: string }) => {
    onConfirm(item);
    onClose();
  };

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(200, 1) + bottomHeight;
    return popupHeight;
  }, []);

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon={false}>
      <View className="w-full bg-white rounded-t-8">
        <View className="flex flex-row items-center justify-center h-48 border-b-1px">
          <Text className="text-6A6A6A text-14">请选择发货方式</Text>
        </View>
        <ScrollView className="w-full h-180" scrollY enhanced showScrollbar={false}>
          {list.length > 0 &&
            list.map((item, index) => {
              return (
                <View
                  key={item.code}
                  className="flex flex-row items-center justify-center w-full h-40 text-2C2A2D text-16 border-b-1px"
                  onClick={() => handleConfirm(item)}
                >
                  {item.message}
                </View>
              );
            })}
        </ScrollView>
      </View>
    </FloatLayout>
  );
};

export default React.memo(LogisticsComPopup);
