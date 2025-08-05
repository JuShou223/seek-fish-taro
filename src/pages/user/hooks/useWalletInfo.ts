import request from '@/utils/request';
import { useState } from 'react';
import { useUserStore } from '@/store';

export const useWalletInfo = () => {
  const userStore = useUserStore();
  const [walletInfo, setWalletInfo] = useState<any>({});

  const onGetWalletInfo = async () => {
    const { res, err } = await request.get('member-service/acount/getUserAccount', {
      userId: userStore?.userInfo?.userid,
    });
    if (!res || res.status !== 'D') {
      setWalletInfo({
        money: '0.00',
        show: false,
        created: false,
      });
    } else {
      setWalletInfo({
        money: res.depoBalance || '0.00',
        show: false,
        created: true,
      });
    }
  };

  return {
    walletInfo,
    setWalletInfo,
    onGetWalletInfo,
  };
};
