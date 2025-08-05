/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/ChangePricePopup.tsx
 * @Description: 改价弹窗
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, Input } from '@tarojs/components';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { useKeyBoardHook } from '@/hooks/useKeyBoardHook';
import type { IEntrustedGoodsItem } from '@/pages/order/entrusted/types';
import { PRICE_POPUP_TYPE_ENUM } from '@/pages/order/types';
import { isIOS, isRN } from '@/utils/platform';
import DetailGoodsItem from './DetailGoodsItem';
import { IGoodsItem } from '../types';
import { IRecycleAddGoodsItem } from '../recycle/types';

interface IChangePricePopupProps {
  show: boolean;
  goodsItem: IGoodsItem | IEntrustedGoodsItem | IRecycleAddGoodsItem;
  onClose?: any;
  refreshOrder?: any;
  priceType?: PRICE_POPUP_TYPE_ENUM;
  commissionOrderNo?: string;
  noServer?: boolean; // 是否与服务端交互
}

const ChangePricePopup: React.FC<IChangePricePopupProps> = ({
  show = false,
  noServer = false,
  onClose,
  goodsItem,
  refreshOrder,
  priceType = PRICE_POPUP_TYPE_ENUM.Sale,
  commissionOrderNo = '',
}) => {
  // rn无法顶起页面
  const [value, setValue] = useState('');
  const { params } = Taro.useRouter();
  // const { refreshPage } = useOrderRelationInfoHook();

  const { keyboardHeight, memoKeyBoardHeight, changeFocus, setKeyboardHeight } = useKeyBoardHook();

  const inputVal = val => {
    setValue(val);
    changeFocus(true);
  };

  // 修改售卖订单
  const onChangeSalePrice = async () => {
    const body = {
      orderNo: (goodsItem as IGoodsItem)?.orderNo,
      changePriceItemList: [
        {
          tradeOrderItemId: goodsItem.id,
          skuId: goodsItem.skuId,
          changePrice: value,
        },
      ],
    };
    const { res, err } = await request.post('trade-service/v1/tradeOrder/changePrice', body);
    if (!err) {
      Taro.showToast({
        title: '改价成功',
        icon: 'none',
      });
      refreshOrder({ id: params.id });
      setValue('');
      onClose();
    }
  };

  // 修改受托订单
  const onChangeEntrustedPrice = async () => {
    const entrustedGoodsItem: IEntrustedGoodsItem = JSON.parse(JSON.stringify(goodsItem));
    console.log('onChangeEntrustedPrice entrustedGoodsItem:', entrustedGoodsItem);
    const body = {
      commissionOrderNo: entrustedGoodsItem?.commissionOrderNo,
      commissionOrderItemUpdateDtoList: [
        {
          id: entrustedGoodsItem.id,
          skuId: entrustedGoodsItem.skuId,
          goodAmount: value,
        },
      ],
    };
    const { res, err } = await request.post('trade-service/commissionOrder/updateByHand', body);
    if (!err) {
      Taro.showToast({
        title: '修改成功',
        icon: 'none',
      });
      refreshOrder({ commissionOrderNo });
      setValue('');
      onClose();
    }
  };

  // 前端手动改价
  const onOwnChangePrice = async () => {
    const entrustedGoodsItem: IEntrustedGoodsItem = JSON.parse(JSON.stringify(goodsItem));

    refreshOrder({ commissionOrderNo: '', newPrice: Number(value), goodsItem: entrustedGoodsItem });
  };

  const getPriceContent = () => {
    let confirmInfo = { title: '', content: '' };
    if ([PRICE_POPUP_TYPE_ENUM.Sale, PRICE_POPUP_TYPE_ENUM.Recycle].includes(priceType)) {
      confirmInfo = {
        title: '确认修改价格',
        content: '改价后，当前订单会调整为最新价格',
      };
    }

    if (priceType === PRICE_POPUP_TYPE_ENUM.Entrusted) {
      confirmInfo = {
        title: '提示',
        content: '确定修改商品的寄售结算价',
      };
    }

    return confirmInfo;
  };

  const handleConfirm = async () => {
    changeFocus(false);
    onClose();
    if (!value) {
      return;
    }
    setTimeout(
      () => {
        Taro.showModal({
          title: getPriceContent().title,
          content: getPriceContent().content, // 内容
          confirmText: '确定',
          confirmColor: '#007AFF',
          cancelText: '取消',
          async success(result) {
            if (result.confirm) {
              if (priceType === PRICE_POPUP_TYPE_ENUM.Sale) {
                onChangeSalePrice();
              }

              // 受托订单修改价格
              if (priceType === PRICE_POPUP_TYPE_ENUM.Entrusted) {
                noServer ? onOwnChangePrice() : onChangeEntrustedPrice();
              }
            }
          },
        });
      },
      isRN ? 700 : 0,
    );
  };

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(200, 1) + bottomHeight + keyboardHeight;
    return popupHeight;
  }, [keyboardHeight]);

  const handleFocus = () => {
    changeFocus(true);
    if (memoKeyBoardHeight && isIOS()) setKeyboardHeight(memoKeyBoardHeight);
  };

  const handleBlur = () => {
    changeFocus(false);
    setKeyboardHeight(0);
    handleConfirm();
    setValue('');
  };

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      {goodsItem && (
        <View className="box-border w-full px-12 py-12">
          <DetailGoodsItem
            goodsItem={goodsItem}
            showButton={false}
            showPrice={false}
            showQuantity={false}
            disabledJump
          />
          <View className="flex flex-row items-center w-full mt-26">
            <Text className="mr-20 text-black text-14">当前价格</Text>
            <View className="flex flex-row items-center font-semibold text-black">
              <Text className="mr-4">¥</Text>
              {priceType === PRICE_POPUP_TYPE_ENUM.Sale && (
                <Text>{(goodsItem as IGoodsItem).price}</Text>
              )}
              {priceType === PRICE_POPUP_TYPE_ENUM.Entrusted && (
                <Text>
                  {(goodsItem as IEntrustedGoodsItem).goodAmount ||
                    (goodsItem as IEntrustedGoodsItem).consignmentAmount}
                </Text>
              )}
              {priceType === PRICE_POPUP_TYPE_ENUM.Recycle && <Text>{goodsItem.price}</Text>}
            </View>
          </View>
          <View className="flex flex-row items-center w-full mb-12 mt-26">
            <Text className="mr-20 text-black text-14">最新价格</Text>
            <View className="flex flex-row items-center font-semibold text-black border-b-1px">
              <Text className="mr-4">¥</Text>
              <Input
                value={value}
                placeholder="请输入"
                className="box-border w-full h-full h-36"
                type="digit"
                adjustPosition
                onFocus={handleFocus}
                onBlur={handleBlur}
                onInput={e => inputVal(e.detail.value)}
              />
            </View>
          </View>
        </View>
      )}
    </FloatLayout>
  );
};

export default React.memo(ChangePricePopup);
