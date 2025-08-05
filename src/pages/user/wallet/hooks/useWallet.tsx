/*
 * @Author: bruce
 * @Date: 2024-09-03 21:12:55
 * @FilePath: /seek-fish-taro/src/pages/user/wallet/hooks/useWallet.tsx
 * @Description:
 */
import { useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { useUserStore } from '@/store';
import { useEventBus } from '@/libs/eventBus';
import { SettingsTypeEnum } from '@/pages/user/types/index';
import type { ICardInfo, IPaymentCardInfo, IWalletInfo } from '../../types/index';

export const useWallet = () => {
  const [hasOpenAccount, setHasOpenAccount] = useState(false);
  const [bankList, setBankList] = useState<ICardInfo[]>([]);
  const [walletInfo, setWalletInfo] = useState<IWalletInfo | null>(null);
  const [paymentBankList, setPaymentBankList] = useState<IPaymentCardInfo[]>([]);

  const userStore = useUserStore();

  const getWithDrawBankList = async () => {
    const { res, err } = await request.get('member-service/withdraw/listWithdrawCard', {
      userId: userStore?.userInfo?.userid,
    });
    if (!err) {
      setBankList(res);
      if (res.length === 0) {
        // 没有绑定银行卡 且 提现
        const { res: _res, err: _err } = await request.get('member-service/acount/getUserAccount', {
          userId: userStore?.userInfo?.userid,
        });
        if (!_err && _res) {
          setHasOpenAccount(true);
        }
      }
    }
  };

  const onGetWalletInfo = async () => {
    const { res, err } = await request.get('member-service/acount/getUserAccount', {
      userId: userStore?.userInfo?.userid,
    });
    console.log('onGetWalletInfo res:', res);
    setWalletInfo(res);
  };

  const getPaymentCardList = async () => {
    const { res, err } = await request.get('trade-service/v1/paymentCard/list');
    if (!err) {
      setPaymentBankList(res);
    }
  };

  useEffect(() => {
    getPaymentCardList();
  }, []);

  useEventBus('bank-add', () => {
    console.log('🚀 ~ useEventBus ~ add:', 'bank-add');
    getPaymentCardList();
  });

  return {
    bankList,
    walletInfo,
    paymentBankList,
    hasOpenAccount,
    getWithDrawBankList,
    onGetWalletInfo,
    getPaymentCardList,
  };
};
