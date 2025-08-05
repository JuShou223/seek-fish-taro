import React, { useEffect, useMemo, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SFInput from '@/components/SFInput';
import SFImage from '@/components/SFImage';

interface IChangeInputPopupProps {
  show: boolean;
  onClose?: any;
  isPaySettingsPage?: boolean;
}

const BankCardWarningPopup: React.FC<IChangeInputPopupProps> = ({
  show = false,
  onClose,
  isPaySettingsPage = false,
}) => {
  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(isPaySettingsPage ? 320 : 400, 1) + bottomHeight;
    return popupHeight;
  }, []);

  return (
    <FloatLayout
      isOpened={show}
      onClose={onClose}
      height={floatLayoutHeight}
      panelStyle={{ borderRadius: '8px 8px 0 0' }}
      showCloseIcon
    >
      <View
        style={{ paddingBottom: `${bottomSafeArea() || px2pix(20)}px` }}
        className="box-border w-full h-full px-12 pt-12 flex flex-col items-center pl-27 pr-14"
      >
        <SFImage
          className="w-239 h-148 mt-44"
          src="https://static.wuyushepin.com/static/img/0103-LQ5m6U.png"
        />
        <View className="w-full box-border flex flex-col items-start">
          <Text className="text-14 text-2C2A2D mt-34">
            {isPaySettingsPage ? '' : '1、'}
            请选择带有银行卡号的面，并确保证件内容文字清晰可见，证件本身无残缺
          </Text>
          {!isPaySettingsPage && (
            <Text className="text-14 text-2C2A2D">2、请上传同一身份证件开户的银行卡</Text>
          )}
          {!isPaySettingsPage && (
            <Text className="text-14 text-2C2A2D">
              3、支持中国银行、农业银行、建设银行、交通银行、邮政银行、华夏银行、招商银行、上海浦发、广发银行、天津银行、济宁银行、民生银行
            </Text>
          )}
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(BankCardWarningPopup);
