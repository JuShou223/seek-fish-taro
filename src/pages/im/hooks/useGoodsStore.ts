/*
 * @Author: bruce
 * @Date: 2025-01-24 14:08:52
 * @FilePath: /seek-fish-taro/src/pages/im/hooks/useGoodsStore.ts
 * @Description:
 */
import { useEffect, useState } from 'react';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { IStoreInfo } from '../types';

export const useGoodsStore = () => {
  const [storeInfo, setStoreInfo] = useState<IStoreInfo | null>(null);

  const { params }: any = Taro.useRouter();

  const onGetStoreInfo = async () => {
    const { res, err } = await request.post('member-service/sellerInfo/getSellerInfoByUserId', {
      userId: Number(params.receiveId),
    });
    if (!err) {
      setStoreInfo(res);
    }
  };

  return {
    storeInfo,
    onGetStoreInfo,
  };
};
