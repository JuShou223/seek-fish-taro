/*
 * @Author: bruce
 * @Date: 2024-11-16 14:25:32
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/created/index.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text, ScrollView } from '@tarojs/components';
import { useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import SFOrderKeyValueItem from '@/components/SFOrderKeyValueItem/index';
import classNames from 'classnames';
import { useEventBus } from '@/libs/eventBus';
import request from '@/utils/request';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { useUserStore } from '@/store/user';
import SFPayPanel from '@/components/SFPayPanel';
import { PAY_TYPE_ENUM } from '@/pages/order/types/index';
import DetailGoodsItem from '../detail/components/DetailGoodsItem';
import ConsignorPopup from './components/ConsignorPopup';
import GoodsListPopup from './components/GoodsListPopup';
import { PRICE_POPUP_TYPE_ENUM } from '../../types';
import { type IEntrustedGoodsItem, type IWuBaseInfo } from '../types/index';
import ChangePricePopup from '../../componnets/ChangePricePopup';
import WuyuBase from '../detail/components/WuyuBase';

export default function EntrustedCreated() {
  const [consignorShow, setConsignorShow] = useState(false);
  const [goodsShow, setGoodsShow] = useState(false);
  const [showPricePoup, setshowPricePoup] = useState<boolean>(false);
  const [showPayPoup, setShowPayPoup] = useState<boolean>(false);
  const [wuyuFee, setWuyuFee] = useState<number>(0);
  const [createdOrderInfo, setInfo] = useState<IEntrustedGoodsItem | null>(null);
  // 寄售价格
  const [consignGoodsAmount, setconsignGoodsAmount] = useState<number | string>(0);
  const [orderInfo, setOrderInfo] = useState<any>({
    goodsList: [],
    consignorItem: null,
    storeId: '',
    wuyuBaseInfo: null,
  });
  const selectGoodsItem = useRef<IEntrustedGoodsItem | null>(null);

  const { containerHeight } = useScrollViewHook();
  const userStore = useUserStore();

  const disabled = useMemo(() => {
    return orderInfo.goodsList.length === 0 || !orderInfo.consignorItem;
  }, [orderInfo]);

  const scrollViewHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    return containerHeight - px2pix(84 + 48 * 2 + 12 * 2, 1) - bottomHeight;
  }, [containerHeight]);

  // 受托总价
  const commissionAmount = useMemo(() => {
    return ((wuyuFee * 100 + Number(consignGoodsAmount) * 100) / 100).toFixed(2);
  }, [wuyuFee, consignGoodsAmount]);

  const calcuteVal = list => {
    let totalAmount = 0;
    list.forEach(item => {
      const { goodAmount } = item;
      totalAmount = totalAmount + goodAmount * 100;
    });
    setconsignGoodsAmount((totalAmount / 100).toFixed(2));
  };

  const handleConfirmConsignor = data => {
    if (data.storeId !== orderInfo.consignorItem?.storeId && orderInfo.consignorItem?.storeId) {
      Taro.showModal({
        title: '是否切换寄售方',
        content: '确定切换寄售方后商品信息将会被清空', // 内容
        confirmText: '确定',
        confirmColor: '#007AFF',
        cancelText: '取消',
        success(result) {
          if (result.confirm) {
            // 切换寄售方，清除信息
            orderInfo.goodsList = [];
            orderInfo.storeId = '';
            orderInfo.wuyuBaseInfo = null;
            orderInfo.consignorItem = data;
            setOrderInfo({ ...orderInfo });
          }
        },
      });
    } else {
      orderInfo.consignorItem = data;
      setOrderInfo({ ...orderInfo });
    }
  };

  const handleConfirmGoods = data => {
    const { goodsList, isBaseStore } = data;
    if (orderInfo.goodsList.length > 0) {
      goodsList.forEach(item => {
        const { skuId, goodAmount, quantity } = item;
        // 已经添加过
        let index = orderInfo.goodsList.findIndex(goodsItem => goodsItem.skuId === skuId);
        if (index > -1) {
          orderInfo.goodsList[index].quantity = orderInfo.goodsList[index].quantity + quantity;
          const totalGoodsAmount = orderInfo.goodsList[index].goodAmount + goodAmount;
          orderInfo.goodsList[index].goodAmount = totalGoodsAmount.toFixed(2);
        } else {
          orderInfo.goodsList.push(item);
        }
      });
    } else {
      // 首次添加
      orderInfo.goodsList = [...goodsList];
    }
    console.log('handleConfirmGoods', orderInfo.goodsList);
    calcuteVal(orderInfo.goodsList);
    setOrderInfo({ ...orderInfo, isBaseStore });
  };

  const openPricePopup = (goodsItem: IEntrustedGoodsItem) => {
    if (!goodsItem) return;
    selectGoodsItem.current = goodsItem;
    setshowPricePoup(true);
  };

  const handleRemove = index => {
    orderInfo.goodsList.splice(index, 1);
    calcuteVal(orderInfo.goodsList);
    setOrderInfo({ ...orderInfo });
  };

  const handleOpenUser = () => {
    setConsignorShow(true);
  };

  const onSave = async (isPay: Boolean) => {
    if (disabled) return;
    const { consignorItem, goodsList, wuyuBaseInfo } = orderInfo;
    const { res, err } = await request.post('trade-service/commissionOrder/handAdd', {
      consignmentStoreId: consignorItem.storeId,
      commissionStoreId: userStore.sellerId,
      consignmentStoreName: consignorItem.storeName,
      commissionOrderItemAddDtoList: goodsList,
      wyBaseId: wuyuBaseInfo?.wuyuBaseInfo?.id || '',
      wyBaseName: wuyuBaseInfo?.wuyuBaseInfo?.warehouseName || '',
      wybAmount: wuyuBaseInfo?.feeVal || 0,
      wybServiceList: wuyuBaseInfo?.checkBoxLabel || [],
    });
    if (!err) {
      const { commissionOrderNo } = res;
      setInfo(res);
      if (!isPay) {
        navigateTo({
          url: `/pages/order/entrusted/success/index?commissionOrderNo=${commissionOrderNo}`,
        });
      } else {
        setShowPayPoup(true);
      }
    }
  };

  const onSavePay = () => {
    if (disabled) return;
    // navigateWithParams('/pages/order/confirm/index', {
    //   storeId: orderInfo.storeId,
    //   goodsList: orderInfo.goodsList,
    // });
    onSave(true);
  };

  const handleRefreshOrder = data => {
    const { goodsItem, newPrice } = data;

    if (newPrice) {
      let index = orderInfo.goodsList.findIndex(item => item.id === goodsItem.id);
      const { goodAmount, quantity } = orderInfo.goodsList[index];
      // 修改受托价
      orderInfo.goodsList[index].goodAmount = newPrice;
      calcuteVal(orderInfo.goodsList);
      setOrderInfo({ ...orderInfo });
    }
  };

  const openGoodsPopup = () => {
    if (!orderInfo.consignorItem) {
      Taro.showToast({ title: '请先选择寄售方', icon: 'none' });
      return;
    }

    setGoodsShow(true);
  };

  useEventBus('receive-base-service', (data: { info: IWuBaseInfo }) => {
    orderInfo.wuyuBaseInfo = data.info;
    console.log('data', data);
    setWuyuFee(data.info.feeVal);
    setOrderInfo({ ...orderInfo });
  });

  const renderPriceArea = (info: any, amount: string | number) => {
    return (
      <View className="box-border w-full p-12 mt-12 bg-white">
        <SFOrderKeyValueItem
          title="寄售总价"
          subTitle={`共 ${info?.goodsList.length} 件`}
          value={amount}
          showSymbol
        />
        {!info.isBaseStore && <SFOrderKeyValueItem title="服务费" value={wuyuFee} showSymbol />}
        <SFOrderKeyValueItem title="合计" value={commissionAmount} showSymbol className="mb-0" />
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '创建受托订单', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-full px-12 pt-12 bg-EFEFEF">
        <View className="box-border flex flex-row items-center justify-between w-full h-48 px-12 mb-12 bg-white rounded-4">
          <Text className="font-medium text-2C2A2D text-16">寄售方</Text>
          <View className="flex flex-row items-center justify-end" onClick={handleOpenUser}>
            <View className="mr-4">
              <Text
                className={classNames(
                  'text-14',
                  orderInfo.consignorItem?.storeName ? 'text-2C2A2D' : 'text-BDBDBD',
                )}
              >
                {orderInfo.consignorItem?.storeName || '请选择'}
              </Text>
            </View>
            <SvgImage name="svg_right-arrow" className="h-12 w-7" />
          </View>
        </View>
        <View className="w-full rounded-4">
          <View className="box-border flex flex-row items-center justify-between w-full h-48 px-12 mb-12 bg-white border-b-1px border-F3F5F7">
            <Text className="font-medium text-2C2A2D text-16">商品信息</Text>
            <View
              className="box-border flex flex-row items-center justify-center h-32 px-6 border border-solid border-2C2A2D rounded-4"
              onClick={() => openGoodsPopup()}
            >
              <Text className="font-medium text-2C2A2D text-12">添加商品</Text>
            </View>
          </View>
          <ScrollView
            className="box-border w-full pb-12"
            scrollY
            enableFlex
            enhanced
            showScrollbar={false}
            // @ts-ignore
            showsVerticalScrollIndicator={false}
            style={{ height: scrollViewHeight }}
          >
            {orderInfo.goodsList.length === 0 && (
              <View
                className="flex flex-row items-center justify-center w-full h-full bg-white"
                style={{ height: scrollViewHeight }}
              >
                <View className="flex flex-col items-center justify-center">
                  <SvgImage name="svg_sale_empty" className="w-64 h-64" />
                  <View className="mt-19">
                    <Text className="font-medium text-black text-20">暂无商品</Text>
                  </View>
                </View>
              </View>
            )}
            {orderInfo.goodsList.length > 0 && (
              <>
                <View className="box-border w-full p-12 bg-white">
                  {orderInfo?.goodsList.length > 0 &&
                    orderInfo.goodsList.map((item, index) => {
                      return (
                        <View key={item.id}>
                          <View className="w-full border-b-1px">
                            {item && (
                              <DetailGoodsItem
                                goodsItem={item}
                                isCreated
                                showButton
                                showRemoveBtn
                                openPricePopup={() => openPricePopup(item)}
                                onRemove={data => handleRemove(index)}
                              />
                            )}
                          </View>
                        </View>
                      );
                    })}
                </View>
                {/* 非管理方店铺展示 */}
                {!orderInfo.isBaseStore && (
                  <View className="w-full mt-12 bg-white">
                    <WuyuBase info={orderInfo.wuyuBaseInfo} showEditIcon />
                  </View>
                )}
                {renderPriceArea(orderInfo, consignGoodsAmount)}
              </>
            )}
          </ScrollView>
        </View>
      </View>
      <View className="box-border w-full pt-16 bg-FAFAFA h-84">
        <View className="flex flex-row items-center justify-center w-full">
          <View
            className={classNames(
              'flex flex-row items-center justify-center mr-16  border border-solid w-164 h-38  rounded-4',
              disabled ? 'bg-white border-BDBDBD' : 'bg-white border-2C2A2D',
            )}
            onClick={() => onSave(false)}
          >
            <Text
              className={classNames(
                'font-medium text-16',
                disabled ? 'text-BDBDBD' : 'text-2C2A2D',
              )}
            >
              保存
            </Text>
          </View>
          <View
            className={classNames(
              'flex flex-row items-center justify-center border border-solid  w-164 h-38 border-BDBDBD rounded-4',
              disabled ? 'bg-BDBDBD border-BDBDBD' : 'border-2C2A2D bg-2C2A2D',
            )}
            onClick={onSavePay}
          >
            <Text
              className={classNames('font-medium text-16', disabled ? 'text-white' : 'text-white')}
            >
              保存并付款
            </Text>
          </View>
        </View>
      </View>
      <ConsignorPopup
        show={consignorShow}
        confirmConsignor={handleConfirmConsignor}
        onCancel={() => setConsignorShow(false)}
      />
      <GoodsListPopup
        show={goodsShow}
        sellerId={userStore.sellerId}
        merchantId={orderInfo.consignorItem?.storeId}
        onConfirm={handleConfirmGoods}
        onCancel={() => {
          setGoodsShow(false);
        }}
      />
      <ChangePricePopup
        priceType={PRICE_POPUP_TYPE_ENUM.Entrusted}
        goodsItem={selectGoodsItem.current as IEntrustedGoodsItem}
        show={showPricePoup}
        noServer
        onClose={() => setshowPricePoup(false)}
        refreshOrder={handleRefreshOrder}
      />
      {createdOrderInfo && (
        <SFPayPanel
          amountPrice={createdOrderInfo.commissionAmount}
          orderSn={createdOrderInfo.commissionOrderNo}
          orderId={createdOrderInfo.id}
          isOpened={showPayPoup}
          replacePage={false}
          tenantId={PAY_TYPE_ENUM.ENTRUST_ORDER}
          onClose={() => {
            setShowPayPoup(false);
          }}
        />
      )}
    </SFLayout>
  );
}
