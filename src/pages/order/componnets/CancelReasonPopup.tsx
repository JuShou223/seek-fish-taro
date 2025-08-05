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
import ReasonList from './ReasonList';
import { POPUP_TYPE_ENUM, type IEnumItem, IOrderListItem, IAfterSaleTypes } from '../types/index';
import type { IEntrustedOrderListItem } from '../entrusted/types';

interface INewEnumItem extends IEnumItem {
  selected: boolean;
}

interface ICancelReasonPopupProps {
  show: boolean;
  orderItem: IOrderListItem | IEntrustedOrderListItem;
  popupType: POPUP_TYPE_ENUM;
  onClose?: any;
  refreshOrder?: any;
}

const defReasonInfo = { code: '', message: '', selected: false };

const CancelReasonPopup: React.FC<ICancelReasonPopupProps> = ({
  show = false,
  orderItem,
  popupType,
  onClose,
  refreshOrder,
}) => {
  const [list, setList] = useState<INewEnumItem[]>([]);
  const [reasonInfo, setReasonInfo] = useState<INewEnumItem>(defReasonInfo);

  const initList = async () => {
    let listResponse;
    console.log('popupType::', popupType);
    if (popupType === POPUP_TYPE_ENUM.Cancel) {
      listResponse = await request.get<IEnumItem[]>('trade-service/v1/tradeOrder/cancelReasonList');
    } else if (popupType === POPUP_TYPE_ENUM.Refund) {
      listResponse = await request.get<IEnumItem[]>('trade-service/v1/tradeOrder/refundReasonList');
    } else if (popupType === POPUP_TYPE_ENUM.Entrusted) {
      listResponse = await request.get<IEnumItem[]>(
        'trade-service/commissionOrder/cancelReasonList',
      );
    }

    if (listResponse.res?.length) {
      const newList = listResponse.res.map((item: INewEnumItem) => {
        item.selected = false;
        return item;
      });
      setList(newList);
    }
  };

  const title = useMemo(() => {
    return popupType === POPUP_TYPE_ENUM.Cancel || popupType === POPUP_TYPE_ENUM.Entrusted
      ? '请选择取消原因'
      : '请选择退款原因';
  }, [popupType]);

  const handleSelect = (data: INewEnumItem) => {
    const newList = list.map((item: INewEnumItem) => {
      if (item.code === data.code) {
        item.selected = !item.selected;
      } else {
        item.selected = false;
      }
      return item;
    });
    setReasonInfo(data);
    setList(newList);
  };

  const handleConfim = async () => {
    const isCancel =
      popupType === POPUP_TYPE_ENUM.Cancel || popupType === POPUP_TYPE_ENUM.Entrusted;
    if (!reasonInfo.code) {
      Taro.showToast({
        title: isCancel ? '取消原因不能为空' : '退款原因不能为空',
        icon: 'none',
      });
      return;
    }
    let confirmRes;
    if (isCancel) {
      if (popupType === POPUP_TYPE_ENUM.Cancel) {
        const body: { orderNo: string; cancelReason: string } = {
          orderNo: orderItem.orderNo,
          cancelReason: reasonInfo.code,
        };
        // 采购订单取消
        confirmRes = await request.post<any>('trade-service/v1/tradeOrder/cancel', body);
      }

      if (popupType === POPUP_TYPE_ENUM.Entrusted) {
        // 受托订单取消
        confirmRes = await request.post<any>('trade-service/commissionOrder/cancel', {
          id: orderItem.id,
          cancelReason: reasonInfo.code,
        });
      }
    } else {
      // 退款取消
      const refundBody = {
        orderNo: orderItem.orderNo,
        refundReason: reasonInfo.code,
        refundScene: IAfterSaleTypes.REFUND_ONLY,
      };
      confirmRes = await request.post<any>('trade-service/v1/tradeOrder/refund', refundBody);
    }

    if (!confirmRes?.err) {
      Taro.showToast({
        title: isCancel ? '取消成功' : '已提交申请',
        icon: 'none',
      });
      if ([POPUP_TYPE_ENUM.Cancel, POPUP_TYPE_ENUM.Refund].includes(popupType)) {
        refreshOrder({ id: orderItem.id });
      }

      if (popupType === POPUP_TYPE_ENUM.Entrusted) {
        //受托订单刷新
        refreshOrder({
          id: orderItem.id,
          commissionOrderNo: (orderItem as IEntrustedOrderListItem).commissionOrderNo,
        });
      }
    }
    onClose();
    const newList = list.map((item: INewEnumItem) => {
      item.selected = false;
      return item;
    });
    setList(newList);
  };

  useEffect(() => {
    if (!show) {
      setReasonInfo(defReasonInfo);
    }
  }, [show]);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(48 + 184 + 54 + 12 + 12, 1) + bottomHeight;
    return popupHeight;
  }, []);

  useEffect(() => {
    initList();
  }, [popupType]);

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View className="box-border w-full px-12 pt-12">
        <View className="flex flex-row items-center justify-center w-full h-48 mb-12">
          <Text className="w-full font-semibold text-center text-2C2A2D text-20">{title}</Text>
        </View>
        <ScrollView
          className="w-full h-184"
          scrollY
          enhanced
          showScrollbar={false}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
        >
          <ReasonList list={list} onConfirm={handleSelect} />
        </ScrollView>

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
