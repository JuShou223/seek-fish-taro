import { IAddress } from '@/pages/order/address/hook';
import { useGoodsStore } from '@/store';
import { IListResponse } from '@/types/global';
import request from '@/utils/request';
import { useEffect, useState } from 'react';

interface IConsignmentAddressesDto {
  addressType: number;
  cityAddressCode: string;
  cityName: string;
  countryAddressCode: string;
  countryName: string;
  createdAt: string;
  deleted: number;
  detailAddress: string;
  districtAddressCode: string;
  districtName: string;
  id: number;
  isDefault: number;
  name: string;
  phoneNumber: string;
  provinceAddressCode: string;
  provinceName: string;
  sellerId: number;
  updatedAt: string;
  userAddress: string;
  userId: number;
  version: number;
}

export interface ISellerInfo {
  applicationStatus: string;
  consignmentAddressesDto: IConsignmentAddressesDto;
  id: number;
  invitationCode: string;
  rejectionReason?: string;
  reviewedAt: string;
  sandTToAccountTimeliness: number;
  storeLogo: string;
  storeName: string;
  submittedAt: string;
  userId: number;
  wyStrictFlag: string;
  xianYuShopName?: string;
}

export interface IWuyuHomeInfo {
  city: string;
  cityCode: string;
  contactPhone: string;
  createdAt: string;
  detailedAddress: string;
  disstrictCode: string;
  district: string;
  id: number;
  province: string;
  provinceCode: string;
  recipientName: string;
  status: string;
  street: string;
  updatedAt: string;
  warehouseName: string;
}

export interface IWuyuPersonnel {
  consignmentPendingGoods?: any;
  consignmentSettleGoods?: any;
  consignmentShopCount: number;
  createdAt: string;
  id: number;
  jobNumber: string;
  name: string;
  status: string;
  updatedAt: string;
  jobNumberName?: string;
}

export const useConsignmentHook = () => {
  const goodsStore = useGoodsStore();
  const [sellerInfoList, setSellerInfoList] = useState<ISellerInfo[]>([]);
  const [wuyuHomeInfoList, setWuyuHomeInfoList] = useState<IWuyuHomeInfo[]>([]);
  const [wuyuPersonnelList, setWuyuPersonnelList] = useState<IWuyuPersonnel[]>([]);
  const [defaultAddress, setDefaultAddress] = useState<IAddress>();

  // 获取严选商家列表
  const getSellerInfoList = async () => {
    const { err, res } = await request.post<IListResponse<ISellerInfo>>(
      'member-service/sellerInfo/getWyStrictList',
      {
        pageSize: 100,
        currentPage: 1,
        wyStrictFlag: 'Y',
      },
    );
    if (!err && res) {
      setSellerInfoList(res.records);
    }
  };

  // 获取物鱼基地列表
  const getWuyuHomeInfo = async () => {
    const { err, res } = await request.post<IListResponse<IWuyuHomeInfo>>(
      'trade-service/v1/wuyuHomeBaseInfo/page',
      {
        pageNo: 1,
        limit: 100,
        status: 'enable',
      },
    );
    if (!err && res) {
      setWuyuHomeInfoList(res.records);
    }
  };

  // 获取员工列表
  const getWuyuPersonnelList = async () => {
    const { err, res } = await request.post<IListResponse<IWuyuPersonnel>>(
      'trade-service/v1/businessPersonnel/page',
      {
        pageNo: 1,
        limit: 100,
      },
    );
    if (!err && res) {
      // 改成 jobNumber + (name)
      const _list = res.records.map(item => ({
        ...item,
        jobNumberName: `${item.jobNumber} (${item.name})`,
      }));
      setWuyuPersonnelList(_list);
    }
  };

  // 获取默认退货地址
  const getDefaultAddress = async () => {
    const { err, res } = await request.post<IAddress>(
      'member-service/userAddresses/getUserDefaultAddress',
      {
        addressType: 0,
      },
    );
    if (!err && res) {
      setDefaultAddress(res);
    }
  };

  useEffect(() => {
    getSellerInfoList();
    getWuyuHomeInfo();
    getWuyuPersonnelList();
    // if (!goodsStore.userAddress) {
    getDefaultAddress();
    // }
  }, []);

  return {
    sellerInfoList,
    wuyuHomeInfoList,
    wuyuPersonnelList,
    defaultAddress,
  };
};
