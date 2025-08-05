import FloatLayout from '@/components/base/FloatLayout';
import { IGlobalComponent } from '@/types/global';
import { View, Text, Image } from '@tarojs/components';
import React, { useEffect, useMemo, useState } from 'react';
import { hoverOpacity } from '@/style/tools';
import Divider from '@/components/base/Divider';
import SFImage from '@/components/SFImage';
import { IPaymentCardInfo } from '@/pages/user/types';
import KeyValueMore from '@/components/SFPayPanel/keyValueMore';
import PayMethodRow from '@/components/SFPayPanel/payMethodRow';
import { PayMethod } from '@/store/order';
import { isRN, isWeapp, isLocalDev } from '@/utils/platform';
import { useAccountStore } from '@/store/account';
import { bottomSafeArea } from '@/utils/screen';
import SFButton from '@/components/SFButton';
import SelectBankPanel from '@/pages/order/componnets/SelectBankPanel';
import { pay } from '@/utils/pay';
import { showError } from '@/utils/toast';
import Taro from '@tarojs/taro';
import SvgImage from '@/components/base/SvgImage';
import { PAY_TYPE_ENUM } from '@/pages/order/types';

interface ISFPayPanelProps extends IGlobalComponent {
  isOpened: boolean;
  onClose: () => void;
  amountPrice: number; // 订单总金额
  orderSn: string;
  orderId: number | string;
  tenantId?: PAY_TYPE_ENUM; // 支付类型
  replacePage?: boolean; // 跳转结果页是否替换当前页面
}

const SFPayPanel: React.FC<ISFPayPanelProps> = ({
  isOpened,
  onClose,
  amountPrice,
  orderSn,
  orderId,
  replacePage = true,
  tenantId = PAY_TYPE_ENUM.PURCHASE_ORDER,
}) => {
  const [currentBank, setCurrentBank] = useState<IPaymentCardInfo>();
  const [showBankPanel, setShowBankPanel] = useState(false);
  const [currentPayMethod, setCurrentPayMethod] = useState<PayMethod>();
  const depoBalance = useAccountStore(state => state.depoBalance);
  const bottom = useMemo(() => {
    return bottomSafeArea();
  }, []);

  const initData = async () => {
    // 获取账户余额
    await useAccountStore.getState().loadAccountInfo();
    if (useAccountStore.getState().depoBalance > amountPrice) {
      // 余额大于订单金额
      setCurrentPayMethod(PayMethod.wallet);
    }
  };

  useEffect(() => {
    initData();
  }, []);

  const onPay = async () => {
    if (!currentPayMethod) {
      showError('请选择支付方式');
      return;
    }
    // 先隐藏
    onClose();

    Taro.showLoading();
    await pay({
      orderSn,
      orderId,
      payMethod: currentPayMethod!,
      amount: amountPrice,
      applyId: currentBank?.id,
      replacePage,
      tenantId,
    });
    Taro.hideLoading();
  };

  const handleBankSelect = (item: IPaymentCardInfo) => {
    console.log('item', item);
    setCurrentBank(item);
  };

  const renderBankPanel = () => {
    return (
      <SelectBankPanel
        isOpened={showBankPanel}
        onClose={() => setShowBankPanel(false)}
        onSelect={handleBankSelect}
      />
    );
  };

  return (
    <View>
      <FloatLayout isOpened={isOpened} onClose={onClose} height={360 + bottom}>
        <View className="box-border flex flex-col px-8">
          <View className="flex flex-row items-center justify-center w-full h-48">
            <Text className="font-medium text-black text-16">请选择支付方式</Text>
          </View>
          <Divider />
          <View className="w-full h-230">
            <PayMethodRow
              type={PayMethod.wallet}
              selected={currentPayMethod === PayMethod.wallet}
              onChange={setCurrentPayMethod}
              value={depoBalance}
              disabled={depoBalance < amountPrice}
            />
            <Divider />
            {isRN && (
              <PayMethodRow
                type={PayMethod.HuiFuAliPay}
                selected={currentPayMethod === PayMethod.HuiFuAliPay}
                onChange={setCurrentPayMethod}
              />
            )}
            {isRN && <Divider />}
            {isRN && (
              <PayMethodRow
                type={PayMethod.HuiFuWxPay}
                selected={currentPayMethod === PayMethod.HuiFuWxPay}
                onChange={setCurrentPayMethod}
              />
            )}
            {isRN && <Divider />}
            {isRN && (
              <PayMethodRow
                type={PayMethod.LargeTransfer}
                selected={currentPayMethod === PayMethod.LargeTransfer}
                onChange={setCurrentPayMethod}
              />
            )}
            {isWeapp && (
              <View className="flex flex-row items-center mt-8">
                <Text className="mr-8 text-12 text-2C2A2D">
                  如需使用其他支付，请前往物鱼APP中支付
                </Text>
              </View>
            )}
            {currentPayMethod === PayMethod.LargeTransfer && (
              <>
                <Divider />
                <View
                  className="flex flex-row items-center justify-between my-12"
                  {...hoverOpacity}
                  onClick={() => setShowBankPanel(true)}
                >
                  <Text className="text-12 text-2C2A2D">银行卡</Text>
                  <View className="flex flex-row items-center">
                    {currentBank ? (
                      <View className="flex flex-row items-center">
                        <SFImage src="" className="w-20 h-20" cdnWidth={20} />
                        <Text className="mr-8 text-12 text-2C2A2D">
                          {currentBank.bankName}（{currentBank.cardNo.slice(-4)}）
                        </Text>
                      </View>
                    ) : (
                      <Text className="mr-6 text-12 text-BDBDBD">请选择</Text>
                    )}
                    <SvgImage name="svg_right-arrow" className="h-12 w-7" />
                  </View>
                </View>
              </>
            )}
            <Divider />
          </View>
          <SFButton type="black" className="mt-18" onClick={onPay}>
            确定
          </SFButton>
          {isRN && renderBankPanel()}
        </View>
      </FloatLayout>
      {isWeapp && renderBankPanel()}
    </View>
  );
};

export default React.memo(SFPayPanel);
