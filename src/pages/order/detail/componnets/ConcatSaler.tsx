/*
 * @Author: bruce
 * @Date: 2024-12-29 09:27:01
 * @FilePath: /seek-fish-taro/src/pages/order/detail/componnets/ConcatSaler.tsx
 * @Description: 联系卖家
 */
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import { View, Text } from '@tarojs/components';
import React, { useMemo } from 'react';
import { useUserStore } from '@/store/user';
import { PAGE_TYPE_ENUM } from '../../types';

interface IProps {
  receiveId: string | number;
  orderId: string;
  orderPageType: PAGE_TYPE_ENUM;
  btnText?: string;
}

const ConcatSaler: React.FC<IProps> = ({
  receiveId,
  orderId,
  orderPageType,
  btnText = '联系卖家',
}) => {
  const userid = useUserStore().userid;

  const isMyStore = useMemo(() => {
    return userid === receiveId;
  }, [userid]);

  const concatPeople = () => {
    if (!orderId) return;
    let path = `/pages/im/chat/index?receiveId=${receiveId}&orderId=${orderId}`;
    if (orderPageType) {
      path = `${path}&orderPageType=${orderPageType}`;
    }
    navigateTo({
      url: path,
    });
  };

  return (
    !isMyStore && (
      <View
        className="box-border flex flex-row items-center justify-center w-full px-8 py-12 mt-12 bg-white rounded-4"
        onClick={concatPeople}
      >
        <View className="pb-5 w-14 h-14">
          <SvgImage name="svg_order_chat_phone" className="w-14 h-14" />
        </View>
        <View className="ml-8">
          <Text className="font-medium text-2C2A2D text-12">{btnText}</Text>
        </View>
      </View>
    )
  );
};

export default React.memo(ConcatSaler);
