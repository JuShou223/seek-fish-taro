/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/ChangeAddressPopup.tsx
 * @Description: 同意退货申请弹窗
 */
import React, { memo, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, Input } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { IRefundAddressInfo } from '../hooks/useRefundInfo';

interface IChangeAddressPopup {
  show: boolean;
  onClose: any;
  onConfirm: any;
  info: IRefundAddressInfo | null;
}

const ChangeAddressPopup: React.FC<IChangeAddressPopup> = ({
  show = false,
  onClose,
  onConfirm,
  info,
}) => {
  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    // 每个区域叠加的高度
    const popupHeight = px2pix(346, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const gotoPage = () => {
    onClose();
    navigateTo({ url: '/pages/order/address/list/index?type=1&select=1' });
  };

  const handleConfirm = () => {
    onConfirm();
  };

  const MailInfo = memo(() => {
    return (
      <View className="w-full mt-24 h-208">
        <View className="w-full mt-24">
          <Text className="text-2C2A2D text-14">请选择地址</Text>
        </View>
        {info ? (
          <View className="box-border w-full p-12 mt-12 bg-F3F5F7">
            <View className="w-full">
              <Text className="mr-12 font-medium text-14 text-2C2A2D">{info.name}</Text>
              <Text className="font-medium text-14 text-2C2A2D">{info.phoneNumber}</Text>
            </View>
            <View className="w-full mt-8 ">
              <Text>
                <Text className="text-14 text-2C2A2D">
                  {info.provinceName}&nbsp;{info.cityName}&nbsp;{info.districtName}&nbsp;
                  {info.detailAddress}
                </Text>
              </Text>
            </View>
          </View>
        ) : (
          <View
            className="box-border w-full p-12 mt-12 h-102 bg-F3F5F7 rounded-4"
            onClick={gotoPage}
          >
            <View className="w-full">
              <Text className="text-2C2A2D text-14">地址</Text>
            </View>
            <View className="w-full mt-8">
              <Text className="text-BDBDBD text-14">请选择</Text>
            </View>
          </View>
        )}
        <View className="w-full mt-12" onClick={gotoPage}>
          <Text className="text-007AFF text-14">更换其他地址</Text>
        </View>
      </View>
    );
  });

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View className="box-border w-full p-16 bg-white">
        <View className="flex flex-row items-center justify-center w-full">
          <Text className="font-medium text-000 text-16">更新商品发货方式选择快递邮寄</Text>
        </View>

        <MailInfo />
        <View
          className="flex flex-row items-center justify-center w-full bg-2C2A2D rounded-4 h-36"
          onClick={() => {
            handleConfirm();
          }}
        >
          <Text className="font-medium text-white text-16">确定</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(ChangeAddressPopup);
