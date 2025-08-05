/*
 * @Author: bruce
 * @Date: 2024-08-25 11:43:50
 * @FilePath: /seek-fish-taro/src/pages/order/hooks/useOrderRelationInfoHook.ts
 * @Description:
 */
import request from '@/utils/request';
import { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { IAddress } from '@/pages/order/address/hook';
import {
  DELIVER_METHOD_ENUM,
  type IOrderListItem,
  type IShippingInfo,
  PACKAGE_TYPE_ENUM,
  PAGE_TYPE_ENUM,
} from '../types/index';

// 过期时间
export const useOrderRelationInfoHook = () => {
  const [detailInfo, setDetailInfo] = useState<IOrderListItem | null>(null);
  const [logisticsInfo, setLogisticsInfo] = useState<IShippingInfo | null>(null);
  const [addressInfo, setAddressInfo] = useState<IAddress | null>(null);

  const { params, path }: any = Taro.useRouter();

  const isPurchaseOrderPage = useMemo(() => {
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  const getOrderDetailInfo = async () => {
    const body: { id?: number; isSeller: number; orderNo?: string } = {
      isSeller: isPurchaseOrderPage ? 0 : 1,
    };
    let res: any = null;
    if (params.tradeOrderNo) {
      body.orderNo = params.tradeOrderNo;
      res = await request.get<{ res: IOrderListItem; err: any }>(
        'trade-service/v1/tradeOrder/getByOrderNo',
        body,
      );
    } else {
      body.id = params.id;
      res = await request.get<{ res: IOrderListItem; err: any }>(
        'trade-service/v1/tradeOrder/get',
        body,
      );
    }

    const { res: data } = res;
    if (data) {
      setDetailInfo(data);
    }
  };

  const onGetLogisticsInfo = async () => {
    const body = {
      orderNo: params.orderNo,
      shippingNo: params.shippingNo,
      shippingCompanyCode: params.shippingCompanyCode,
      packageType: params.packageType || PACKAGE_TYPE_ENUM.SELLER_PACKAGE,
    };
    const { res, err } = await request.post('trade-service/v1/tradeOrder/shipping/detail', body);
    if (res) {
      setLogisticsInfo(res);
    }
  };

  // 更新配送方式
  const onUpdateDeliverMethod = async ({
    orderNo,
    deliveryTypeCode,
    userAddressId = 0,
  }: {
    orderNo: string;
    deliveryTypeCode: DELIVER_METHOD_ENUM;
    userAddressId?: number;
  }) => {
    const body: {
      orderNo: string;
      deliveryTypeCode: DELIVER_METHOD_ENUM;
      userAddressId?: number;
    } = {
      orderNo,
      deliveryTypeCode,
    };
    if (userAddressId) {
      body.userAddressId = userAddressId;
    }
    const { res, err } = await request.post('trade-service/v1/tradeOrder/updateDeliveryType', body);
    if (!err) {
      getOrderDetailInfo();
      Taro.showToast({
        title: '修改成功',
        icon: 'success',
      });
    }
  };

  // 普通商品发货
  const commonGoodsDeliver = async body => {
    return new Promise(async (resolve, reject) => {
      const { res, err } = await request.post('trade-service/v1/tradeOrder/deliver', { ...body });
      if (!err) {
        resolve(true);
      } else {
        reject(false);
      }
    });
  };

  // 计算差值
  const getDiff = gmtCreate => {
    if (!gmtCreate) return 0;
    const newTime = gmtCreate;
    const elapsedTime = Math.floor((new Date(newTime).getTime() - new Date().getTime()) / 1000);
    return elapsedTime > 0 ? elapsedTime : 0;
  };

  const isOrderListPage = () => {
    return path === '/pages/order/list/index';
  };

  return {
    detailInfo,
    logisticsInfo,
    isPurchaseOrderPage,
    addressInfo,
    getDiff,
    isOrderListPage,
    getOrderDetailInfo,
    onGetLogisticsInfo,
    setAddressInfo,
    onUpdateDeliverMethod,
    commonGoodsDeliver,
  };
};
