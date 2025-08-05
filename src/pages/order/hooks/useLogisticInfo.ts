/*
 * @Author: bruce
 * @Date: 2025-01-04 10:09:41
 * @FilePath: /seek-fish-taro/src/pages/order/hooks/useLogisticInfo.ts
 * @Description: 处理物流相关的逻辑
 */
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { DELIVER_METHOD_ENUM, PACKAGE_TYPE_ENUM } from '../types';

export interface ICompanyInfo {
  logisticsName: string;
  logisticsCode: string;
}

export function useLogisticInfo() {
  const [companyList, setCompanyList] = useState<ICompanyInfo[]>([]);

  const getCompanyList = async () => {
    const { res, err } = await request.get('merchant-service/app/common/listLogistics');
    if (res) {
      setCompanyList(res);
    }
  };

  const ViewLogisticsStep = ({
    orderNo,
    logisticsNo,
    logisticsCode,
    packageType,
  }: {
    orderNo: string;
    logisticsNo: string;
    logisticsCode: string;
    packageType: PACKAGE_TYPE_ENUM;
  }) => {
    navigateTo({
      url: `/pages/order/logistics/index?orderNo=${orderNo}&shippingNo=${logisticsNo}&shippingCompanyCode=${logisticsCode}&packageType=${packageType}`,
    });
  };

  return { companyList, ViewLogisticsStep, getCompanyList };
}
