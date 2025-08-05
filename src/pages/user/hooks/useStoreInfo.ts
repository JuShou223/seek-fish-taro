import request from '@/utils/request';

/*
 * @Author: bruce
 * @Date: 2024-09-11 22:10:49
 * @FilePath: /seek-fish-taro/src/pages/user/hooks/useStoreInfo.ts
 * @Description:
 */
import { useEffect, useMemo, useState } from 'react';

export const useStoreInfo = () => {
  const [storeInfo, setStoreInfo] = useState<any>(null);

  const onGetStoreInfo = async () => {
    const { res, err } = await request.post('member-service/sellerInfo/getCurrentSellerInfo');
    if (res) {
      setStoreInfo(res);
    }
  };

  return {
    storeInfo,
    onGetStoreInfo,
  };
};
