/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/wallet/withdraw/index.tsx
 * @Description:
 */
import { View, Text, Input, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useMemo, useEffect } from 'react';
import SFLayout from '@/layouts';
import classNames from 'classnames';
import { navigateTo } from '@/utils/router';
import { ICardInfo, IPaymentCardInfo, SettingsTypeEnum } from '@/pages/user/types/index';
import { showSuccess, showError } from '@/utils/toast';
import { useEventBus } from '@/libs/eventBus';
import { useUserStore } from '@/store';
import request from '@/utils/request';
import SvgImage from '@/components/base/SvgImage';
import { useWallet } from '../hooks/useWallet';

const phoneNumber = '0571-85805537';

export default function WalletWithDraw() {
  const [value, setValue] = useState('');

  const { params } = Taro.useRouter();

  const userStore = useUserStore();

  const { bankList, getWithDrawBankList, walletInfo, onGetWalletInfo } = useWallet();

  const [currentBank, setCurrentBank] = useState<ICardInfo>();

  const amount = useMemo(() => {
    return walletInfo?.depoBalance || 0;
  }, [walletInfo?.depoBalance]);

  // const bankText = useMemo(() => {
  //   let text = '请选择';
  //   if (bankList.length > 0) {
  //     const bankInfo = bankList[0];
  //     const finalFourNum = bankInfo.cardNo.slice(-4);
  //     text = bankInfo.bankName ? `${bankInfo.bankName}(${finalFourNum})` : `(${finalFourNum})`;
  //   }
  //   return text;
  // }, [bankList]);

  const bankText = useMemo(() => {
    if (currentBank) {
      const finalFourNum = currentBank.cardNo.slice(-4);
      return currentBank.bankName
        ? `${currentBank.bankName}(${finalFourNum})`
        : `(${finalFourNum})`;
    }
    return '请选择';
  }, [currentBank]);

  useEffect(() => {
    if (bankList.length > 0) {
      setCurrentBank(bankList[0]);
    }
  }, [bankList]);

  const disabled = useMemo(() => {
    return !(Number(value) <= Number(amount) && bankList.length > 0);
  }, [value]);

  const errorShow = useMemo(() => {
    return Boolean(Number(value) > Number(amount));
  }, [value]);

  const BtnClass = classNames(
    'flex flex-row items-center justify-center w-full  h-51 rounded-8',
    disabled ? 'bg-DADADA' : 'bg-2C2A2D',
  );

  const withdrawAll = () => {
    console.log('1111');
    setValue(`${amount}`);
  };

  const inputAmount = (val: any) => {
    setValue(val);
    return val;
  };

  const onConfim = async () => {
    if (!disabled) {
      const { res, err } = await request.post('member-service/withdraw/apply', {
        userId: userStore?.userInfo?.userid,
        applyAmount: Number(value),
      });
      if (!err) {
        showSuccess('提现成功');
        onGetWalletInfo();
      } else {
        showError('提现失败');
      }
    }
  };

  useEffect(() => {
    getWithDrawBankList();
    onGetWalletInfo();
  }, []);

  useEventBus('select-bank', (item: ICardInfo | IPaymentCardInfo) => {
    setCurrentBank(item as ICardInfo);
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '提现', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-screen h-screen px-8 py-12 bg-FAFAFA rounded-4">
        <View className="box-border w-full px-24 py-24 bg-white ">
          <View className="mb-25">
            <Text className="font-semibold text-2C2A2D text-16 ">提现金额</Text>
          </View>
          <View className="relative flex flex-row items-end justify-between h-50 border-b-1px">
            <Text className="font-semibold text-black text-36">¥</Text>
            <View className="box-border mx-4">
              <Input
                type="digit"
                confirmType="done"
                className="bg-white text-36 h-36 w-213"
                value={value}
                onInput={e => inputAmount(e.detail.value)}
              />
            </View>

            <Text className="font-semibold text-F8BF82 text-14 w-100" onClick={withdrawAll}>
              全部提现
            </Text>
          </View>
          {errorShow && (
            <View className="w-full mt-16">
              <Text className="font-medium text-FF4848 text-14">输入金额超过物鱼钱包金额</Text>
            </View>
          )}
          <View className="w-full mt-14">
            <Text className="font-medium text-6A6A6A text-14">
              可提现金额 ¥ {Number(amount).toFixed(2)}
            </Text>
          </View>
        </View>
        <View className="box-border flex flex-row items-center justify-between mt-12 bg-white h-72 px-19 rounded-4">
          <View className="flex flex-row">
            <Text className="font-medium text-000 text-14 w-50">提现至</Text>
          </View>
          <View
            className="flex flex-row items-center justify-end"
            onClick={() => {
              navigateTo({
                url: `/pages/user/wallet/settings/index?settingPageType=${SettingsTypeEnum.WITHDRAW}&isSelectBank=1`,
              });
            }}
          >
            <View className="flex flex-row justify-between mr-8">
              {currentBank && (
                <Image className="w-20 h-20 mr-8" src={currentBank?.logoUrl} mode="aspectFill" />
              )}
              <Text
                className={classNames(
                  'font-medium text-14',
                  currentBank ? 'text-2C2A2D' : 'text-BDBDBD',
                )}
              >
                {bankText}
              </Text>
            </View>
            <SvgImage name="svg_right-arrow" className="h-12 w-7" />
          </View>
        </View>
        <View className="w-full mt-25">
          <View className={BtnClass} onClick={onConfim}>
            <Text
              className={classNames(
                'font-semibold',
                disabled ? ' text-black opacity-60' : 'text-white',
              )}
            >
              提现
            </Text>
          </View>
          <Text className="flex flex-row items-center w-full mt-12">
            <Text className="text-6A6A6A text-12">
              提现金额将在次日到账。例如周五提现，将在周六到账。如有疑问，请致电
            </Text>
            <Text
              className="ml-4 text-007AFF text-12"
              onClick={() => {
                Taro.makePhoneCall({
                  phoneNumber,
                }).catch(e => {
                  Taro.showToast({ title: '拨打电话失败', icon: 'error' });
                });
              }}
            >
              {phoneNumber}
            </Text>
          </Text>
        </View>
      </View>
    </SFLayout>
  );
}
