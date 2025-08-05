/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/RefundAddressPopup.tsx
 * @Description: 同意退货申请弹窗
 */
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, Input } from '@tarojs/components';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { navigateTo } from '@/utils/router';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import Taro from '@tarojs/taro';
import SvgImage from '@/components/base/SvgImage';
import { useOrderStore } from '@/store';
import SFTabAction from '@/components/SFTabAction';
import { IRefundAddressInfo } from '../hooks/useRefundInfo';
import { DELIVER_METHOD_ENUM } from '../types';

interface IRefundAddressPopup {
  show: boolean;
  onClose: any;
  onConfirm: any;
  info: IRefundAddressInfo | null;
}

const RefundAddressPopup: React.FC<IRefundAddressPopup> = ({
  show = false,
  onClose,
  onConfirm,
  info,
}) => {
  const [deliverMethod, setDeliverMethod] = useState<DELIVER_METHOD_ENUM>(
    DELIVER_METHOD_ENUM.EXPRESS,
  );
  const [active, setActive] = useState(0);
  const tabList = ['快递邮寄', '自提'];
  const { params, path }: any = Taro.useRouter();

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    // 每个区域叠加的高度
    const popupHeight = px2pix(402, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const setSelectAddressTarget = () => {
    if (path === '/pages/order/list/index') {
      useOrderStore.setState({ selectAddressTarget: 'orderList' });
    } else if (path === '/pages/order/detail/index') {
      useOrderStore.setState({ selectAddressTarget: 'orderDetail' });
    } else if (path === '/pages/order/refund/detail/index') {
      useOrderStore.setState({ selectAddressTarget: 'refundDetail' });
    } else {
      useOrderStore.setState({ selectAddressTarget: undefined });
    }
  };

  const gotoPage = () => {
    onClose();
    setSelectAddressTarget();
    navigateTo({ url: '/pages/order/address/list/index?type=0&select=1' });
  };

  const handleChangeDeliverMethod = (index: number) => {
    setDeliverMethod(index === 0 ? DELIVER_METHOD_ENUM.EXPRESS : DELIVER_METHOD_ENUM.SELFPICKUP);
    setActive(index);
  };

  const isPickUp = useMemo(() => {
    return deliverMethod === DELIVER_METHOD_ENUM.SELFPICKUP;
  }, [deliverMethod]);

  const MailInfo = memo(() => {
    return (
      <View className="w-full mt-24 h-208">
        <View className="w-full ">
          <Text className="text-2C2A2D text-14">请选择退货地址，对方将按以下地址退回包裹</Text>
        </View>
        {info && (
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
        )}
        <View className="w-full mt-12" onClick={gotoPage}>
          <Text className="text-007AFF text-14">更换其他退换地址</Text>
        </View>
      </View>
    );
  });

  const PickUpInfo = memo(() => {
    return (
      <View className="w-full mt-24 bg-white h-208">
        <View className="flex flex-row items-center justify-center w-full h-56 ">
          <SvgImage name="svg_self_pickup" className="w-32 h-32" />
          <View className="flex flex-col items-center justify-center ml-12">
            <Text className="text-12 text-2C2A2D">
              自提交易无需填写地址，付款后联系卖家自提商品
            </Text>
          </View>
        </View>
      </View>
    );
  });

  const handleConfirm = () => {
    onConfirm({ deliveryType: deliverMethod });
  };

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View className="box-border w-full p-16 bg-white">
        <View className="flex flex-row items-center justify-center w-full">
          <Text className="font-medium text-000 text-16">同意退货申请</Text>
        </View>
        <View className="flex flex-row items-center justify-end w-full mt-12"></View>
        <SFTabAction
          tabs={tabList}
          active={active}
          className="h-32"
          onChange={index => {
            handleChangeDeliverMethod(index);
          }}
        />
        {isPickUp ? <PickUpInfo /> : <MailInfo />}
        <View
          className="flex flex-row items-center justify-center w-full bg-2C2A2D rounded-4 h-36"
          onClick={() => {
            handleConfirm();
          }}
        >
          <Text className="font-medium text-white text-16">同意</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(RefundAddressPopup);
