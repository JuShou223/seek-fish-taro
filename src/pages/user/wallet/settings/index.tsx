/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/wallet/settings/index.tsx
 * @Description:
 */
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useMemo, useEffect, useCallback } from 'react';
import SFLayout from '@/layouts';
import SFSwipeAction from '@/components/SFSwipeAction';
import { SettingsTypeEnum, CARDTYPENUM } from '@/pages/user/types/index';
import { navigateBack, navigateTo } from '@/utils/router';
import request from '@/utils/request';
import { emit, useEventBus } from '@/libs/eventBus';
import { bottomSafeArea } from '@/utils/screen';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFImage from '@/components/SFImage';
import { useWallet } from '../hooks/useWallet';
import type { ICardInfo, IPaymentCardInfo } from '../../types/index';

const deleteShelfOptions = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];

export default function WalletWithDraw() {
  const [title, setTitle] = useState('支付设置');
  const { params }: any = Taro.useRouter();
  const settingPageType = params.settingPageType ? Number(params.settingPageType) : 0;
  const isSelectBank = params.isSelectBank ? Number(params.isSelectBank) : 0;
  const { bankList, getWithDrawBankList, paymentBankList, getPaymentCardList, hasOpenAccount } =
    useWallet();
  const { containerHeight } = useScrollViewHook();

  const systemInfo = Taro.getSystemInfoSync();

  // 屏幕高度-底部聊天输入框高度-状态栏高度
  const scrollViewMaxHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 34;
    return containerHeight - bottomHeight;
  }, []);

  useEventBus('bank-add', () => {
    // 更新银行卡 刷新列表
    if (settingPageType === SettingsTypeEnum.PAY_MENT) {
      getPaymentCardList();
    } else {
      getWithDrawBankList();
    }
  });

  const isPayPage = useMemo(() => {
    return settingPageType === SettingsTypeEnum.PAY_MENT;
  }, []);

  const clickBankItem = (item: ICardInfo | IPaymentCardInfo) => {
    if (isPayPage) return;
    if (isSelectBank) {
      // 选择银行卡 发送事件 跳转到上级页面
      emit('select-bank', item);
      navigateBack();
    } else {
      navigateTo({
        url: `/pages/user/wallet/brankadd/index?settingPageType=${settingPageType}&id=${item.id}`,
      });
    }
  };

  const jumpDetailPage = (item: ICardInfo | IPaymentCardInfo) => {
    let cardInfo = '';
    if (isPayPage) {
      const { accName, cardNo, bankName, logoUrl, cardType, bankBranchName } =
        item as IPaymentCardInfo;
      const data = {
        accName: accName,
        cardNo: cardNo,
        bankName: bankName,
        branchName: bankBranchName,
        cardType: Number(cardType === 'P'),
        logoUrl: logoUrl,
      };
      cardInfo = JSON.stringify(data);
    } else {
      const { attachment, bankName, cardNo, cardType } = item as ICardInfo;
      const attachmentData = JSON.parse(attachment);
      const data = {
        ...attachmentData,
        accName: attachmentData.cardName,
        bankName: bankName,
        cardNo: cardNo,
        cardType,
      };
      cardInfo = JSON.stringify(data);
    }
    navigateTo({
      url: `/pages/user/wallet/carddetail/index?cardInfo=${cardInfo}&settingPageType=${settingPageType}`,
    });
  };

  const showUpdateBtn = useMemo(() => {
    if (settingPageType === SettingsTypeEnum.WITHDRAW && bankList.length >= 1) {
      return true;
    } else {
      return false;
    }
  }, [bankList]);

  const gotoPage = () => {
    console.log('🚀 ~ gotoPage ~ showUpdateBtn:', isPayPage, showUpdateBtn, hasOpenAccount);

    if (isPayPage || !showUpdateBtn) {
      if (!isPayPage && !hasOpenAccount) {
        Taro.showModal({
          title: '开通物鱼钱包',
          content: '请开通物鱼钱包后再进行操作',
          confirmText: '去开通',
          cancelText: '取消',
          success: res => {
            if (res.confirm) {
              navigateTo({
                url: '/pages/user/applyseller/index?step=1',
              });
            }
          },
        });
        return;
      }
      navigateTo({
        url: `/pages/user/wallet/brankadd/index?settingPageType=${settingPageType}`,
      });
    } else {
      clickBankItem(bankList[0]);
    }
  };

  const updateBank = () => {
    navigateTo({
      url: `/pages/user/wallet/brankadd/index?settingPageType=${settingPageType}&id=${bankList[0]?.id}`,
    });
  };

  const handleDelete = async (item: ICardInfo | IPaymentCardInfo) => {
    Taro.showLoading();
    console.log('🚀 ~ handleDelete ~ item:', item);
    if (settingPageType === SettingsTypeEnum.PAY_MENT) {
      // 只有支付能删除
      const { err, res } = await request.delete('trade-service/v1/paymentCard/delete/' + item.id);
      if (!err) {
        // 刷新列表
        getPaymentCardList();
      }
    }
    Taro.hideLoading();
  };

  const getAttachMent = (attachment: string) => {
    if (!attachment) return {};
    return JSON.parse(attachment);
  };

  useEffect(() => {
    if (settingPageType === SettingsTypeEnum.PAY_MENT) {
      setTitle('支付设置');
      getPaymentCardList();
    } else {
      setTitle('提现设置');
      getWithDrawBankList();
    }
  }, [settingPageType]);

  const renderItem = (item: ICardInfo | IPaymentCardInfo) => {
    return (
      <View className="w-full mb-12">
        <SFSwipeAction
          key={item.id}
          options={settingPageType === SettingsTypeEnum.PAY_MENT ? deleteShelfOptions : undefined}
          disabled={Number(params.settingPageType) === SettingsTypeEnum.WITHDRAW}
          onClick={() => handleDelete(item)}
        >
          <View
            className="box-border flex flex-col px-12 py-12 bg-white border border-solid border-D7D7D7 w-359 rounded-8 h-100 shrink-0 tap-white"
            key={item.id}
            onClick={() => jumpDetailPage(item)}
          >
            <View className="flex flex-row items-center">
              {item.logoUrl && (
                <SFImage src={item.logoUrl} className="w-28 h-28" cdnWidth={28} mode="aspectFill" />
              )}
              {getAttachMent((item as ICardInfo).attachment).logoUrl ? (
                <SFImage
                  src={getAttachMent((item as ICardInfo).attachment).logoUrl}
                  className="w-28 h-28"
                  cdnWidth={28}
                  mode="aspectFill"
                />
              ) : null}
              <View className="ml-8">
                <Text className="font-semibold text-2C2A2D text-16">{item.bankName}</Text>
              </View>
            </View>
            <View className="mt-4 text-6A6A6A text-12">
              {settingPageType === SettingsTypeEnum.WITHDRAW
                ? item.cardType === CARDTYPENUM.public
                  ? '对公'
                  : '对私'
                : item.cardType === 'E'
                  ? '对公'
                  : '对私'}
            </View>
            <Text className="mt-2 font-semibold text-black text-18">
              **** **** **** {item.cardNo.slice(-4)}
            </Text>
          </View>
        </SFSwipeAction>
      </View>
    );
  };

  return (
    <SFLayout showNavigation navigationOptions={{ title, showLeftIcon: true, leftIcon: 'back' }}>
      <ScrollView
        className="w-full"
        scrollY
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: scrollViewMaxHeight }}
      >
        <View
          className="box-border w-screen px-8 py-12"
          style={{ paddingBottom: bottomSafeArea() }}
        >
          {settingPageType === SettingsTypeEnum.WITHDRAW && bankList.map(item => renderItem(item))}
          {settingPageType === SettingsTypeEnum.PAY_MENT &&
            paymentBankList.map(item => renderItem(item))}
          {!showUpdateBtn && (
            <View
              className="box-border flex flex-row items-center w-full px-32 py-16 font-semibold text-black bg-white border border-solid h-54 border-2C2A2D rounded-8"
              onClick={gotoPage}
            >
              <Text>+添加银行卡</Text>
            </View>
          )}
          {showUpdateBtn && (
            <>
              <View
                className="box-border flex flex-row items-center w-full px-32 py-16 font-semibold text-black bg-white border border-solid h-54 border-2C2A2D rounded-8"
                onClick={updateBank}
              >
                <Text>更换银行卡</Text>
              </View>
              <View className="mt-12 text-000000 text-14 px-4 mt-18 font-normal">
                目前提现只支持绑定一张银行卡，如果更换其他的银行卡，会覆盖之前绑定银行卡。
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SFLayout>
  );
}
