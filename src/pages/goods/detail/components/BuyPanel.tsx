import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Button, Image, ScrollView } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';
import Checkbox from '@/components/base/Checkbox';
import SFButton from '@/components/SFButton';

import { IGoodsDetail, IGoodsSkuDto } from '@/pages/goods/detail/hook';
import SFImage from '@/components/SFImage';
import InputNumber from '@/components/base/InputNumber';
import FloatLayout from '@/components/base/FloatLayout';
import { useOrderStore } from '@/store/order';
import { jumpToWy } from '@/pages/goods/detail/tools';
import SvgImage from '@/components/base/SvgImage';
import { hoverOpacity } from '@/style/tools';

interface IBuyPanelProps extends IGlobalComponent {
  panelType: 'buy' | 'addCart' | 'goodsMsg' | 'none';
  goodsId?: string;
  detail?: IGoodsDetail;
  initCount?: number;
  initCurrent?: number;
  useWy?: boolean;
  onUseWyChange?: (useWy: boolean) => void;
  hideBuyPanel?: () => void;
  onAddCart?: (skuId: number, count: number) => void;
  onSendGoodsMsg?: any;
}

const SkuRow: React.FC<{
  sku: IGoodsSkuDto;
  selected: boolean;
  index: number;
  onClick: (index: number) => void;
}> = React.memo(({ sku, selected = false, onClick, index }) => {
  const disabled = sku.isSoldOut === 1;

  const rootClass = classNames(
    'flex flex-row justify-between items-center h-33 px-8 box-border w-293',
    { 'mt-8': index === 0 },
    { 'mt-12': index > 0 },
    'box-border rounded-2',
    { tap: !disabled },
    [
      disabled
        ? 'bg-F3F5F7'
        : selected
          ? 'border border-black border-solid'
          : 'border border-BDBDBD border-solid',
    ],
  );

  return (
    <View
      className={rootClass}
      hoverStyle={disabled ? undefined : { opacity: 0.7 }}
      onClick={() => disabled || onClick(index)}
    >
      <Text className="text-12 text-2C2A2D">{sku.spec}</Text>
      <Text className="text-12 text-2C2A2D">¥ {sku.pubPrice}</Text>
    </View>
  );
});

const BuyPanel: React.FC<IBuyPanelProps> = ({
  panelType,
  hideBuyPanel,
  detail,
  onAddCart,
  initCount = 1,
  initCurrent,
  useWy,
  onUseWyChange,
  onSendGoodsMsg,
}) => {
  const rootClass = classNames(
    'flex flex-col justify-between w-full h-full px-16 pt-20 box-border',
  );

  const handleBuy = useOrderStore(state => state.handleBuy);
  const [count, setCount] = React.useState(initCount);
  const [current, setCurrent] = React.useState(initCurrent || 0);
  const [_useWy, setUseWy] = useState(false);

  useEffect(() => {
    if (panelType !== 'none') {
      if (useWy !== undefined) {
        setUseWy(useWy);
      }
    }
  }, [panelType]);

  const handleInnerUseWyChange = useCallback((value: boolean) => {
    setUseWy(value);
    onUseWyChange?.(value);
  }, []);

  const serviceFee = useMemo(() => {
    if ((detail?.skuDtoList?.length || 0) > 0) {
      return detail!.skuDtoList[current].serviceFee;
    }
    return 0;
  }, [detail, current]);

  const showWyService = useMemo(() => {
    return detail?.supportWy === 1 && ['buy', 'goodsMsg'].includes(panelType);
  }, [detail, panelType]);

  useEffect(() => {
    setCount(initCount);
  }, [initCount]);

  const onSkuClick = useCallback((index: number) => {
    setCurrent(index);
  }, []);

  const handleConfirmClick = () => {
    if (!currentSKU) {
      return;
    }

    if (panelType === 'buy') {
      handleBuy(detail!.storeDTO.storeId, [
        {
          buyCount: count,
          selectWy: useWy ? 1 : 0,
          skuId: currentSKU.id,
        },
      ]);
    } else if (panelType === 'addCart') {
      onAddCart?.(currentSKU.id, count);
    } else if (panelType === 'goodsMsg') {
      onSendGoodsMsg({
        ...currentSKU,
      });
    }
    hideBuyPanel?.();
  };
  useEffect(() => {
    if (initCurrent !== undefined) {
      setCurrent(initCurrent);
      return;
    }

    if (detail?.skuDtoList && detail.skuDtoList.length > 0) {
      for (let i = 0; i < detail.skuDtoList.length; i++) {
        if (detail.skuDtoList[i].isSoldOut === 0) {
          setCurrent(i);
          return;
        }
      }
    }
  }, [detail, initCurrent]);

  const currentSKU = useMemo(() => {
    return detail?.skuDtoList[current];
  }, [detail, current]);

  // 当前选择sku的附件
  const attachmentStr = useMemo(() => {
    if (!currentSKU) {
      return null;
    }

    if (currentSKU?.attachment) {
      const obj = JSON.parse(currentSKU.attachment);
      if (obj?.length > 0) {
        return obj
          .filter(item => item?.value)
          .map(item => {
            if (item?.data) {
              return `${item.key}（${item.data}）`;
            }
            return item.key;
          })
          .join('、');
      }
    }
    return null;
  }, [currentSKU]);

  const handleCountChange = useCallback((value: number) => {
    setCount(value);
  }, []);

  if (!detail) {
    return null;
  }

  return (
    <FloatLayout isOpened={panelType !== 'none'} onClose={hideBuyPanel}>
      <View className={rootClass}>
        <View className="flex flex-col w-full">
          <View className="flex flex-row h-80">
            <View className="box-border border border-solid w-80 h-80 border-F9F9F9 rounded-4">
              <SFImage
                cdnWidth={80}
                className="w-80 h-80 "
                src={currentSKU?.skuImage || detail?.spuImage}
              />
            </View>
            <View className="flex flex-col justify-between ml-16">
              <View className="flex flex-row">
                <Text className="font-semibold text-14 text-FF4848">¥ {currentSKU?.pubPrice}</Text>
                {currentSKU?.marketPrice && (
                  <Text className="mt-3 ml-12 line-through text-12 text-979797">
                    ¥ {currentSKU?.marketPrice}
                  </Text>
                )}
              </View>
              <Text className="text-black text-12">已选 {currentSKU?.spec}</Text>
              <InputNumber value={count} onChange={handleCountChange} min={1} />
            </View>
          </View>
          <ScrollView
            scrollY
            style={{ height: 340 }}
            // @ts-ignore
            showsVerticalScrollIndicator={false}
            showScrollbar={false}
            enhanced
          >
            <View className="flex flex-col items-start justify-start">
              <View className="mt-16 font-semibold text-16 text-2C2A2D">款式</View>
              {detail?.skuDtoList.map((sku, index) => (
                <SkuRow
                  key={sku.id}
                  sku={sku}
                  selected={current === index}
                  index={index}
                  onClick={onSkuClick}
                />
              ))}
              {/* 附件 */}
              {attachmentStr && (
                <View className="flex flex-col mt-16">
                  <View className="font-semibold text-16 text-2C2A2D">附件</View>
                  <View className="box-border flex flex-row items-center px-8 py-8 mt-8 border border-solid rounded-2 border-2C2A2D">
                    <Text className="text-14 text-2C2A2D">{attachmentStr}</Text>
                  </View>
                </View>
              )}

              {showWyService && (
                <View className="flex flex-row items-center mt-16">
                  <View className="mr-6 font-semibold text-16 text-2C2A2D">物鱼宝服务</View>
                  <View
                    {...hoverOpacity}
                    className="flex flex-row items-center"
                    onClick={() => {
                      jumpToWy();
                      hideBuyPanel?.();
                    }}
                  >
                    <SvgImage name="svg_new_tips" className="w-12 h-12" />
                  </View>
                </View>
              )}
              {showWyService && (
                <View className="flex flex-row items-center mt-5">
                  <Checkbox
                    checked={_useWy}
                    onChange={() => {
                      handleInnerUseWyChange(!_useWy);
                    }}
                  />
                  <Text className="ml-6 text-14 text-2C2A2D">服务费 ¥ {serviceFee}</Text>
                </View>
              )}
              <View className="h-20" />
            </View>
          </ScrollView>
        </View>
        <SFButton className="mb-46" type="black" onClick={handleConfirmClick}>
          确认
        </SFButton>
      </View>
    </FloatLayout>
  );
};

export default React.memo(BuyPanel);
