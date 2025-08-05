/*
 * @Author: bruce
 * @Date: 2025-01-04 10:09:41
 * @FilePath: /seek-fish-taro/src/pages/order/hooks/useRefundInfo.ts
 * @Description: 处理退款相关的逻辑
 */
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import router, { navigateTo } from '@/utils/router';
import { useEventBus } from '@/libs/eventBus';
import { useOrderStore } from '@/store';
import {
  DELIVER_METHOD_ENUM,
  IAfterSaleTypes,
  IOrderListItem,
  PAGE_TYPE_ENUM,
  REFUND_STATS_ENUM,
} from '../types';

export interface IRefundAddressInfo {
  addressType?: number;
  cityAddressCode?: string;
  cityName: string;
  countryAddressCode?: string;
  countryName?: string;
  createdAt?: string;
  deleted?: number;
  detailAddress: string;
  districtAddressCode?: string;
  districtName: string;
  id: number;
  isDefault?: number;
  name: string;
  phoneNumber: string;
  provinceAddressCode?: string;
  provinceName: string;
  sellerId?: number;
  updatedAt?: string;
  userAddress?: string;
  userId?: number;
  version?: number;
}

// 退款商品信息
export interface IRefundGoodsItem {
  brandId: number;
  brandName: string;
  brandNameEn: string;
  isConsignment: string;
  isWyb: string;
  price: number;
  quantity: number;
  skuCode: string;
  skuId: number;
  skuName: string;
  skuPic: string;
  skuProperties: string;
}

export interface ISellerAddressInfo {
  refundAddressId: number;
  shippingAddress: string;
  shippingCity: string;
  shippingCountry: string;
  shippingDistrict: string;
  shippingName: string;
  shippingPhone: string;
  shippingProvince: string;
}

export interface IReturnNodeListItem {
  areaCode: string;
  areaName: string;
  context: string;
  status: string;
  statusCode: string;
  time: string;
}

export interface IReturnTradeOrderShippingDto {
  nodeList: IReturnNodeListItem[];
  shippingCompanyCode: string;
  shippingCompanyName: string;
  shippingNo: string;
}

export interface IRefundInfo {
  agreenTime: string;
  applyDate: string;
  goodsDtoList: IRefundGoodsItem[];
  payType: string;
  refundAmount: number;
  refundReason: string;
  refundState: REFUND_STATS_ENUM;
  refundSuccessTime: string;
  refundScene: IAfterSaleTypes;
  refundSceneDesc: string;
  sellerShippingAddressDtoList: ISellerAddressInfo;
  tradeOrderShippingDto: IReturnTradeOrderShippingDto;
}

// 退货物流表单
export interface ILogisticFormInfo {
  returnNo: string;
  shippingCompanyCode: string;
  shippingNo: string;
  shippingCompanyName?: string;
}

export function useRefundInfo() {
  const [refundInfo, setRefundInfo] = useState<IRefundInfo | null>(null);
  const [refundAddressInfo, setRefundAddressInfo] = useState<IRefundAddressInfo | null>(null);
  const [logisticFormInfo, setLogisFormInfo] = useState<ILogisticFormInfo>({
    returnNo: '',
    shippingCompanyCode: '',
    shippingNo: '',
    shippingCompanyName: '请选择',
  });
  const [addressInfoRefresh, setAddressInfoRefresh] = useState(false);

  const { params, path }: any = Taro.useRouter();

  const getRefundDetailInfo = async () => {
    const body = { tradeRefunOrderNo: params.refundNo };
    const { res, err } = await request.post<IRefundInfo>(
      'trade-service/v1/tradeOrder/refundInfo',
      body,
    );
    if (!err) {
      setLogisFormInfo({ ...logisticFormInfo, returnNo: params.refundNo });
      setRefundInfo(res as IRefundInfo);
    }
  };

  // 获取退货地址
  const getRefundAddress = async () => {
    const { res, err } = await request.post('member-service/userAddresses/getUserDefaultAddress', {
      addressType: 0,
    });
    if (!err) {
      if (res) {
        setRefundAddressInfo(res);
      } else {
        getRefundAddressList();
      }
    }
  };

  // 退款地址列表
  const getRefundAddressList = async () => {
    const { res, err } = await request.post('member-service/userAddresses/getUserAddresses', {
      addressType: 0,
    });
    if (!err && res?.length > 0) {
      setRefundAddressInfo(res[0]);
    }
  };

  // 用户退货物流信息填写
  const addReturnInfo = async (formInfo: ILogisticFormInfo) => {
    const { res, err } = await request.post('trade-service/v1/tradeOrder/refundShipInfoAdd', {
      ...formInfo,
    });
    if (!err) {
      Taro.showToast({
        icon: 'none',
        title: '提交成功',
      });
      getRefundDetailInfo();
    }
  };

  // 处理退款
  const handleRefund = (options, cb) => {
    console.log('handleRefund options', options);
    // refundAddressId有值则是退货退款，否则为退款
    const { orderNo, refundAddressId = '', deliveryType = DELIVER_METHOD_ENUM.EXPRESS } = options;
    const isExpress = deliveryType === DELIVER_METHOD_ENUM.EXPRESS;
    Taro.showModal({
      title: isExpress ? '确认同意退款申请' : '确认收货',
      content: isExpress
        ? '同意后，申请退款的订单金额会将会按原路退还买家的支付账号'
        : '确定后，商品金额会按原路退回买家的支付账号', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      async success(result) {
        if (result.confirm) {
          const body: any = {
            orderNo,
            deliveryType,
          };
          if (refundAddressId) body.refundAddressId = refundAddressId;
          const { res, err } = await request.post('trade-service/v1/tradeOrder/agreeRefund', body);
          if (!err) {
            cb();
            Taro.showToast({
              title: '操作成功',
              icon: 'none',
            });
          }
        }
      },
    });
  };

  // 确认收货
  const handleReceipt = (options, cb) => {
    Taro.showModal({
      title: '确认收货',
      content: '确认后，退款金额会按原路退还买家的支付账号', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      async success(result) {
        if (result.confirm) {
          const { tradeOrderRefundDto: refundDto } = options;

          const { res, err } = await request.post(
            'trade-service/v1/tradeOrder/refundShipConfirmReceipt',
            {
              refundNo: refundDto?.refundNo,
              refundId: (refundDto as any)?.id,
            },
          );
          if (!err) {
            Taro.showToast({
              title: '确认收货成功',
              icon: 'none',
            });
          }
          cb();
        }
      },
    });
  };

  const transferData = (item: IRefundAddressInfo | null) => {
    return {
      shippingAddress: item
        ? `${item.provinceName}${item.cityName}${item.districtName}${item.detailAddress || ''}`
        : '',
      shippingPhone: item?.phoneNumber || '',
      shippingName: item?.name || '',
    };
  };

  const viewRefundDetailPage = ({
    orderPageType,
    orderNo,
    id,
    refundNo,
    buyerId,
    sellerId,
    refundState,
    deliveryType,
  }) => {
    let receiveId = Number(orderPageType) === PAGE_TYPE_ENUM.PURCHASE_ORDER ? sellerId : buyerId;
    navigateTo({
      url: `/pages/order/refund/detail/index?orderPageType=${orderPageType}&orderNo=${orderNo}&id=${id}&refundNo=${refundNo}&receiveId=${receiveId}&refundState=${refundState}&deliveryType=${deliveryType}`,
    });
  };

  useEffect(() => {}, []);

  return {
    refundInfo,
    refundAddressInfo,
    logisticFormInfo,
    addressInfoRefresh,
    viewRefundDetailPage,
    setLogisFormInfo,
    handleRefund,
    handleReceipt,
    transferData,
    getRefundAddress,
    getRefundDetailInfo,
    addReturnInfo,
    setAddressInfoRefresh,
    setRefundAddressInfo,
  };
}
