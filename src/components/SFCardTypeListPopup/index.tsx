/*
 * @Author: bruce
 * @Date: 2024-08-28 13:30:40
 * @FilePath: /seek-fish-taro/src/components/SFCardTypeListPopup/index.tsx
 * @Description: 证件类型，即将废弃
 */
import { ScrollView, View } from '@tarojs/components';
import React, { useEffect, useMemo, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import request from '@/utils/request';

interface IBrankListPopup {
  show: boolean;
  onCancel: any;
  onConfirm: any;
  popupTitle: string;
}

const SFCardTypeListPopup: React.FC<IBrankListPopup> = ({
  show = false,
  onCancel,
  onConfirm,
  popupTitle = '请选择',
}) => {
  const [list, setList] = useState<any[]>([]);

  const handleSelect = bankItem => {
    onConfirm(bankItem);
  };

  useEffect(() => {
    setList([
      {
        code: 0,
        label: '身份证',
      },
      {
        code: 1,
        label: '护照',
      },
      {
        code: 2,
        label: '军官证',
      },
      {
        code: 3,
        label: '士兵证',
      },
      {
        code: 4,
        label: '回乡证',
      },
      {
        code: 5,
        label: '户口本',
      },
      {
        code: 6,
        label: '国外护照',
      },
      {
        code: 7,
        label: '警官证',
      },
      {
        code: 8,
        label: '文职干部证',
      },
      {
        code: 9,
        label: '港澳台同胞通行证',
      },
      {
        code: 10,
        label: '外国人居留证',
      },
      {
        code: 11,
        label: '其他',
      },
    ]);
  }, []);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(244 + 48 + 48, 1) + bottomHeight;
    return popupHeight;
  }, []);

  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      height={floatLayoutHeight}
      showCloseIcon={false}
    >
      <View className="box-border w-full bg-white rounded-t-8">
        <View className="flex flex-row items-center justify-center h-48 text-6A6A6A text-14 border-b-1px">
          {popupTitle}
        </View>
        <ScrollView className="w-full h-244" scrollY enhanced showScrollbar={false}>
          {list.length > 0 &&
            list.map((item, index) => {
              return (
                <View
                  key={item.code}
                  className="flex flex-row items-center justify-center w-full h-40 text-2C2A2D text-16 border-b-1px"
                  onClick={() => handleSelect(item)}
                >
                  {item.label}
                </View>
              );
            })}
        </ScrollView>

        <View
          className="flex flex-row items-center justify-center h-48 text-6A6A6A text-20"
          onClick={onCancel}
        >
          取消
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SFCardTypeListPopup);
