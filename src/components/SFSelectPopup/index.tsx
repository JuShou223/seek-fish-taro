/*
 * @Author: bruce
 * @Date: 2024-08-28 13:30:40
 * @FilePath: /seek-fish-taro/src/components/SFSelectPopup/index.tsx
 * @Description: 选择弹窗
 */
import { ScrollView, View, Text } from '@tarojs/components';
import React from 'react';
import FloatLayout from '@/components/base/FloatLayout';

interface ISelectPopup {
  show: boolean;
  onCancel: any;
  onConfirm: any;
  popupTitle: string;
  list: any[];
  floatLayoutHeight: number;
  scrollViewHeight: number;
  transProps?: any;
}

const SFSelectPopup: React.FC<ISelectPopup> = ({
  show = false,
  onCancel,
  onConfirm,
  popupTitle = '请选择',
  list,
  floatLayoutHeight,
  scrollViewHeight,
  transProps,
}) => {
  const handleSelect = bankItem => {
    onCancel();
    onConfirm(bankItem);
  };

  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      height={floatLayoutHeight}
      showCloseIcon={false}
    >
      <View className="box-border w-full rounded-t-8">
        {popupTitle && (
          <View className="flex flex-row items-center justify-center bg-white h-54 border-b-1px">
            <Text className="text-6A6A6A text-14">{popupTitle}</Text>
          </View>
        )}
        <ScrollView
          className="w-full bg-white h-162"
          scrollY
          enhanced
          showScrollbar={false}
          style={{ height: scrollViewHeight }}
        >
          {list.length > 0 &&
            list.map((item, index) => {
              return (
                <View
                  key={transProps ? item[transProps.code] : item.code}
                  className="flex flex-row items-center justify-center w-full h-54 border-b-1px"
                  onClick={() => handleSelect(item)}
                >
                  <Text className="text-2C2A2D text-16">
                    {transProps ? item[transProps.label] : item.label}
                  </Text>
                </View>
              );
            })}
        </ScrollView>
        <View className="w-full h-8 bg-F2F3F5"></View>

        <View
          className="flex flex-row items-center justify-center h-48 bg-white"
          onClick={onCancel}
        >
          <Text className="text-1D2129 text-16">取消</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SFSelectPopup);
