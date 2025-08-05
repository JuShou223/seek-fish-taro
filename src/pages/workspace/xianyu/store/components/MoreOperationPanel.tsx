import FloatLayout from '@/components/base/FloatLayout';
import SvgImage from '@/components/base/SvgImage';
import { switchTab } from '@/utils/router';
import request from '@/utils/request';
import { showError } from '@/utils/toast';
import { Input, type ITouchEvent, Text, View } from '@tarojs/components';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '@/components/base/Modal';
import { SellerInfo } from '../type';

interface IProps {
  isOpened: boolean;
  sellerInfo: SellerInfo;
  onClose: () => void;
  openUnlinkConfirm: () => void;
}

const MoreOperationPanel: React.FC<IProps> = ({
  isOpened,
  onClose,
  sellerInfo,
  openUnlinkConfirm,
}) => {
  const unlink = () => {
    onClose();
    setTimeout(() => {
      openUnlinkConfirm();
    }, 400);
  };

  return (
    <FloatLayout
      isOpened={isOpened}
      onClose={onClose}
      showCloseIcon
      height={200}
      panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4 }}
    >
      <View className="box-border flex flex-col items-center w-full p-16">
        <View className="font-medium text-black text-16">操作</View>
        <View
          className="box-border flex flex-row w-full items-center p-16 mt-24 bg-F3F5F7 rounded-4"
          onClick={unlink}
        >
          <SvgImage name="svg_xianyu_unlink" className="h-16 w-16"></SvgImage>
          <Text className="font-medium text-14 text-2C2A2D ml-6">解除绑定</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(MoreOperationPanel);
