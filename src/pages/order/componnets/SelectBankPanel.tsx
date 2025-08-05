/*
 * @Author: bruce
 * @Date: 2024-09-16 09:01:38
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/SelectBankPanel.tsx
 * @Description:
 */
import FloatLayout from '@/components/base/FloatLayout';
import { IGlobalComponent } from '@/types/global';
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useEffect } from 'react';
import { hoverOpacity } from '@/style/tools';
import Divider from '@/components/base/Divider';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import { useWallet } from '@/pages/user/wallet/hooks/useWallet';
import { IPaymentCardInfo } from '@/pages/user/types';

interface ISelectBankPanelProps extends IGlobalComponent {
  isOpened: boolean;
  onClose: () => void;
  onSelect: (item: IPaymentCardInfo) => void;
}

const SelectBankPanel: React.FC<ISelectBankPanelProps> = ({ isOpened, onClose, onSelect }) => {
  const { paymentBankList } = useWallet();

  const onSelectItem = (item: IPaymentCardInfo) => {
    onSelect(item);
    onClose();
  };

  const renderItem = (item: IPaymentCardInfo) => {
    return [
      <View
        key={item.id}
        className="box-border flex flex-row items-center h-48 px-8 mt-10 w-343"
        {...hoverOpacity}
        onClick={() => {
          onSelectItem(item);
        }}
      >
        <SFImage src={item.logoUrl} className="w-20 h-20" cdnWidth={20} />
        <View className="ml-8 font-medium text-14 text-2C2A2D">{item.bankName}</View>
        {/* // 最后四位银行卡号 */}
        <Text className="ml-8 font-medium text-14 text-2C2A2D">（{item.cardNo.slice(-4)}）</Text>
      </View>,
      <Divider key={'divider_' + item.id} />,
    ];
  };

  return (
    <FloatLayout isOpened={isOpened} onClose={onClose} height={360}>
      <View className="box-border flex flex-col items-center w-full pt-20 pb-28">
        <Text className="font-semibold text-16 text-2C2A2D">选择银行卡</Text>
        <ScrollView scrollY style={{ height: 360 - 20 - 28 - 22 }} className="px-16">
          {paymentBankList.map(item => renderItem(item))}
          <View
            key="add"
            className="box-border flex flex-row items-center h-48 px-8 mt-10 w-343"
            {...hoverOpacity}
            onClick={() => {
              onClose();
              navigateTo({
                url: '/pages/user/wallet/settings/index?settingPageType=1',
              });
            }}
          >
            {/* <SFImage src={''} className="w-20 h-20" cdnWidth={20} /> */}
            <SvgImage name="svg_wallet_add-bank" className="w-20 h-20" />

            <View className="ml-8 font-medium text-14 text-2C2A2D">添加银行卡</View>
          </View>
          <Divider key="divider_add" />
        </ScrollView>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SelectBankPanel);
