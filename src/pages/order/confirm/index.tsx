import { useCallback, useEffect, useState } from 'react';
import Taro, { useRouter } from '@tarojs/taro';
import { View, Image, Text, ScrollView } from '@tarojs/components';

import SFLayout from '@/layouts';
import Divider from '@/components/base/Divider';
import SFShop from '@/components/SFShop';
import SFGoodsRowItem from '@/components/SFGoods/SFGoodsRowItem';

import { hoverOpacity } from '@/style/tools';

import { navigateTo } from '@/utils/router';
import SFImage from '@/components/SFImage';
import WuyubaoBG from '@/assets/images/wuyubao-bg.png';
import { PayMethod, SettlementTypeMap, useOrderStore } from '@/store/order';
import SFButton from '@/components/SFButton';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useEventBus } from '@/libs/eventBus';
import { useAccountStore } from '@/store/account';
import { showError } from '@/utils/toast';
import { isRN, isWeapp, isLocalDev } from '@/utils/platform';
import SelectBankPanel from '@/pages/order/componnets/SelectBankPanel';
import { IPaymentCardInfo } from '@/pages/user/types';
import KeyValueMore from '@/components/SFPayPanel/keyValueMore';
import PayMethodRow from '@/components/SFPayPanel/payMethodRow';
import SvgImage from '@/components/base/SvgImage';
import { useUserStore } from '@/store';
import SwitchDeliverMethod from '@/pages/order/componnets/SwitchDeliverMethod';
import { NATIVE_ENV } from '@/libs/nativeInfo';
import { DELIVER_METHOD_ENUM } from '../types';

export default function OrderConfirm() {
  const params = useRouter().params;

  const { containerHeight } = useScrollViewHook();
  const supportWy = useOrderStore(state => state.isWuYu === 1);
  const [showBankPanel, setShowBankPanel] = useState(false);
  // const [currentPayMethod, setCurrentPayMethod] = useState<PayMethod>(PayMethod.wallet);
  const {
    total,
    goodsPrice,
    shippingFee,
    wuYuFee,
    amountPrice,
    settlementType,
    goodsList,
    address,
    storeDTO,
    currentPayMethod,
    currentBank,
  } = useOrderStore(state => state);
  const depoBalance = useAccountStore(state => state.depoBalance);

  // 测试账号，小程序申请使用
  const isTestUserId = Number(useUserStore().userid) === 4 || NATIVE_ENV !== 'RELEASE';
  console.log('isTestUserId', isTestUserId);

  const settlementTypeText = SettlementTypeMap[settlementType];

  useEventBus('select-address', ({ address: _address }) => {
    useOrderStore.setState({ address: _address, userAddressId: _address.id });
  });

  const initData = async () => {
    // 获取账户余额
    await useAccountStore.getState().loadAccountInfo();
    const { storeId, goodsList: goodsListStr = '' } = params;
    if (!storeId || !goodsListStr) {
      showError('参数错误');
      return;
    }
    const _goodsList = JSON.parse(goodsListStr);
    await useOrderStore.getState().checkout(Number(storeId), _goodsList);

    // 获取默认地址
    await useOrderStore.getState().getDefaultAddress();
  };

  useEffect(() => {
    initData();
  }, []);

  const handleGoodsCountChange = (value: number, index: number) => {
    const checkoutParams = useOrderStore.getState().checkoutParams;
    const newGoodsList = [...checkoutParams.goodsList];
    newGoodsList[index].buyCount = value;

    useOrderStore.getState().checkout(checkoutParams.storeId, newGoodsList);
  };

  const setCurrentPayMethod = (type: PayMethod) => {
    useOrderStore.setState({ currentPayMethod: type });
  };

  const handleBankSelect = (item: IPaymentCardInfo) => {
    console.log('item', item);
    // setCurrentBank(item);
    useOrderStore.setState({ currentBank: item });
  };

  const handleBuyClick = () => {
    if (!address && useOrderStore.getState().deliveryTypeCode !== DELIVER_METHOD_ENUM.SELFPICKUP) {
      showError('请选择地址');
      return;
    }
    if (!currentPayMethod) {
      showError('请选择支付方式');
      return;
    }

    // 获取结算方式
    if (currentPayMethod === PayMethod.wallet) {
      // 物鱼钱包
      if (depoBalance < amountPrice) {
        showError('钱包余额不足');
        return;
      }
    } else if (currentPayMethod === PayMethod.LargeTransfer) {
      // 大额转账
      if (!currentBank) {
        showError('请选择银行卡');
        return;
      }
    }

    if (currentPayMethod === PayMethod.wallet) {
      Taro.showModal({
        title: '物鱼钱包支付',
        content: '支付后，订单将无法联系卖家改价。请确定是否立即支付？', // 内容
        confirmText: '立即支付',
        confirmColor: '#007AFF',
        cancelText: '暂不支付',
        async success(result) {
          useOrderStore.getState().submit(Boolean(result.confirm));
          if (result.cancel) {
            // 服务没有及时生成订单
            setTimeout(() => {
              navigateTo({
                url: '/pages/order/list/index?orderPageType=1&orderState=UNPAID',
              });
            }, 300);
          }
        },
      });
    } else {
      useOrderStore.getState().submit(true);
    }
  };

  const handleConfirmDeliverMethod = async (val: DELIVER_METHOD_ENUM) => {
    console.log('handleConfirmDeliverMethod val', val);
    useOrderStore.setState({ deliveryTypeCode: val });
  };

  const renderAddressSelect = () => {
    return (
      <SwitchDeliverMethod
        address={address as any}
        onConfirm={(val: DELIVER_METHOD_ENUM) => {
          handleConfirmDeliverMethod(val);
        }}
      />
    );
  };

  const renderPriceInfoBlock = () => {
    return (
      <View className="box-border flex flex-col py-12 mt-12">
        {/* <KeyValueMore title="价格明细" /> */}
        <View className="font-medium text-14 text-2C2A2D">价格明细</View>
        <KeyValueMore
          title="商品总价"
          info={`共${total}件`}
          value={`¥ ${goodsPrice}`}
          className="mt-12"
        />
        <KeyValueMore title="运费" value={`¥ ${shippingFee}`} className="mt-12" />
        {supportWy && <KeyValueMore title="物鱼宝服务" className="mt-12" value={`¥ ${wuYuFee}`} />}
        <KeyValueMore title="合计" value={`¥ ${amountPrice}`} className="mt-12" />
      </View>
    );
  };

  const renderPayMethodBlock = () => {
    return (
      <View className="box-border flex flex-col mt-24">
        <KeyValueMore title="支付方式" />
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
        {(isRN || isTestUserId) && (
          <PayMethodRow
            type={PayMethod.HuiFuWxPay}
            selected={currentPayMethod === PayMethod.HuiFuWxPay}
            onChange={setCurrentPayMethod}
          />
        )}
        {(isRN || isTestUserId) && <Divider />}
        {isRN && (
          <PayMethodRow
            type={PayMethod.LargeTransfer}
            selected={currentPayMethod === PayMethod.LargeTransfer}
            onChange={setCurrentPayMethod}
          />
        )}
        {/* {isWeapp && (
          <View className="flex flex-row items-center mt-12">
            <Text className="mr-8 text-12 text-2C2A2D">如需使用其他支付，请前往物鱼APP中支付</Text>
          </View>
        )} */}
        {currentPayMethod === PayMethod.LargeTransfer && (
          <>
            <Divider />
            <View
              className="flex flex-row items-center justify-between my-12"
              {...hoverOpacity}
              onClick={() => {
                setShowBankPanel(true);
              }}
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
      </View>
    );
  };

  const renderBottomBar = () => {
    return (
      <View className="flex flex-row justify-end bg-white h-84 px-17 pt-15 divider-top-F6">
        <View className="flex flex-row items-center h-38">
          <Text className="text-12 text-6A6A6A mr-14">共 {total} 件</Text>
          <Text className="mr-16 font-semibold text-14 text-2C2A2D">¥ {amountPrice}</Text>
          <SFButton
            type="black"
            className="w-120"
            width="none"
            onClick={handleBuyClick}
            disabled={!currentPayMethod}
          >
            结算
          </SFButton>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '确认订单',
        showLeftIcon: true,
        leftIcon: 'back',
      }}
    >
      <ScrollView
        className="box-border flex flex-col w-full"
        scrollY
        style={{ height: containerHeight - 84 }}
      >
        {supportWy && (
          <View className="relative w-full pr-8 h-81 pt-25 pl-22">
            <Image className="absolute top-0 w-359 h-81 left-8 " src={WuyubaoBG} />
            <View className="relative font-medium w-337 text-12 text-945933 zi-10">
              你已订购物鱼宝服务，付款后商品将先寄送到物鱼基地进行质检和鉴定。如果鉴定不通过的商品将退回商家，同时你支付的商品金额将会退回到你的支付账户上。
            </View>
          </View>
        )}
        <View className="box-border flex flex-col w-screen h-auto px-16 pb-40">
          {renderAddressSelect()}
          <Divider />
          <SFShop className="mt-12" type="small" shop={storeDTO} />
          {goodsList.map((item, index) => (
            <SFGoodsRowItem
              key={item.spuId}
              className="mt-12"
              goods={item}
              onCountChange={value => handleGoodsCountChange(value, index)}
            />
          ))}
          {/* 重要!!! 不要删 !!! 下一期可能会用 */}
          {/* <View
            className="flex flex-row items-center justify-between my-12"
            {...hoverOpacity}
            onClick={() => {
              Taro.showActionSheet({
                itemList: Object.values(SettlementTypeMap),
                success: res => {
                  const type: 'POST_PAYMENT' | 'PREPAYMENT' = Object.keys(SettlementTypeMap)[
                    res.tapIndex
                  ] as 'POST_PAYMENT' | 'PREPAYMENT';
                  useOrderStore.setState({ settlementType: type });
                },
              });
            }}
          >
            <Text className="text-12 text-2C2A2D">结算方式</Text>
            <View className="flex flex-row items-center">
              <Text className="mr-6 text-12 text-2C2A2D">{settlementTypeText}</Text>
              <Image className="h-12 w-7" src={RightArrowSVG} svg />
            </View>
          </View> */}
          {/* 重要!!! 不要删 !!! 下一期可能会用 */}
          {/* <Divider /> */}
          {renderPriceInfoBlock()}
          <Divider />
          {renderPayMethodBlock()}
        </View>
      </ScrollView>
      {renderBottomBar()}
      <SelectBankPanel
        isOpened={showBankPanel}
        onClose={() => setShowBankPanel(false)}
        onSelect={handleBankSelect}
      />
    </SFLayout>
  );
}
