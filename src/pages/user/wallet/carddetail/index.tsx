import { View, Image, Text } from '@tarojs/components';
import { useRouter } from '@tarojs/taro';
import { useMemo, useState } from 'react';
import SFKeyValue from '@/components/SFKeyValue';
import SFLayout from '@/layouts';
import { SettingsTypeEnum } from '../../types';

export default function BankCardDetail() {
  const params = useRouter().params;
  const cardInfo = params.cardInfo ? JSON.parse(params.cardInfo) : {};

  // 是否支付设置
  const isPaySettingsPage = useMemo(() => {
    return Number(params.settingPageType) === SettingsTypeEnum.PAY_MENT;
  }, [params]);
  const title = useMemo(() => {
    return isPaySettingsPage ? '支付银行卡' : '提现银行卡';
  }, [isPaySettingsPage]);

  const renderLogoVal = () => {
    return (
      <View className="flex flex-row items-center box-border shrink py-14">
        <View className="flex flex-row justify-end items-center grow">
          {cardInfo.logoUrl && (
            <View className="w-20 h-20 mr-8">
              <Image src={cardInfo.logoUrl} className="w-full h-full" />
            </View>
          )}
          {cardInfo.bankName && (
            <Text className="text-14 text-black mr-5">{cardInfo.bankName}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SFLayout showNavigation navigationOptions={{ title, showLeftIcon: true, leftIcon: 'back' }}>
      <View className="w-full h-full px-8 pt-15 box-border bg-FAFAFA">
        <SFKeyValue
          title="银行账户类型"
          className="px-8 bg-white"
          showMore={false}
          value={cardInfo.cardType ? '对私' : '对公'}
        />
        <SFKeyValue
          title="账户名称"
          className="px-8 bg-white"
          showMore={false}
          value={cardInfo.accName}
        />
        <SFKeyValue
          title="银行卡号"
          className="px-8 bg-white"
          showMore={false}
          value={cardInfo.cardNo}
        />
        <SFKeyValue title="银行名称" className="px-8 bg-white" showMore={false}>
          {renderLogoVal()}
        </SFKeyValue>
        {cardInfo.cardType === 0 && (
          <SFKeyValue
            title="银行支行名称"
            className="px-8 bg-white"
            showMore={false}
            value={cardInfo.branchName}
          />
        )}
      </View>
    </SFLayout>
  );
}
