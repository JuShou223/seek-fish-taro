/*
 * @Author: bruce
 * @Date: 2024-08-25 11:43:50
 * @FilePath: /seek-fish-taro/src/pages/order/hooks/useOrderPopupHook.ts
 * @Description:
 */
import request from '@/utils/request';
import { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { useUserStore } from '@/store/user';
import { POPUP_TYPE_ENUM, type IBtnItem } from '../types/index';

export const useOrderPopupHook = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [showPayPoup, setShowPayPoup] = useState(false);
  const [showPricePoup, setShowPricePoup] = useState(false);
  const [refundAddressShow, setRefundAddressShow] = useState(false);
  const [changeAddressShow, setChangeAddressShow] = useState(false);
  const [popupType, setPopupType] = useState<POPUP_TYPE_ENUM>(POPUP_TYPE_ENUM.Cancel);

  const { path }: any = Taro.useRouter();

  const handleOpenPopup = () => {
    setShowPopup(true);
  };

  const handleOpenPayPopup = () => {
    setShowPayPoup(true);
  };

  const handleOpenPricePopup = () => {
    setShowPricePoup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
  };

  const handleClosePayPopup = () => {
    setShowPayPoup(false);
  };

  const handleClosePricePopup = () => {
    setShowPricePoup(false);
  };

  const handleSetPopupType = (type: POPUP_TYPE_ENUM) => {
    console.log('handleSetPopupType');
    setPopupType(type);
    handleOpenPopup();
  };

  const isOrderListPage = () => {
    return path === '/pages/order/list/index';
  };

  return {
    showPopup,
    showPayPoup,
    showPricePoup,
    popupType,
    refundAddressShow,
    handleOpenPopup,
    handleOpenPayPopup,
    handleOpenPricePopup,
    handleClosePopup,
    handleClosePayPopup,
    handleClosePricePopup,
    handleSetPopupType,
    isOrderListPage,
    setRefundAddressShow,
    changeAddressShow,
    setChangeAddressShow,
  };
};
