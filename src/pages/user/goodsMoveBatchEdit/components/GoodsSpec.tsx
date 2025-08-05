import SFKeyValue from '@/components/SFKeyValue';
import Block from '@/pages/goods/create/components/Block';
import { useGoodsStore } from '@/store/goods';
import { navigateTo } from '@/utils/router';
import { Image, Input, Swiper, SwiperItem, Text, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Taro, { useRouter } from '@tarojs/taro';
import SFButton from '@/components/SFButton';
import { isRN, isWeapp } from '@/utils/platform';
import TransportTypeSelect from '@/pages/goods/create/components/TransportTypeSelect';
import Checkbox from '@/components/base/Checkbox';
import SvgImage from '@/components/base/SvgImage';
import Divider from '@/components/base/Divider';
import SFAddressPicker from '@/components/SFAddressPicker';
import { showInfo } from '@/utils/toast';
import { jumpToWy } from '@/pages/goods/detail/tools';

interface IProps {
  showWyChannel?: boolean;
}

const GoodsSpec: React.FC<IProps> = ({ showWyChannel }) => {
  const { goodsType, creatGoodsType } = useRouter<{
    goodsType: string;
    creatGoodsType?: string;
  }>().params;

  const setGoodsState = useGoodsStore(state => state.setState);
  const specName = useGoodsStore(state => state.specName);
  const specPoolList = useGoodsStore(state => state.specPoolList);
  const skuList = useGoodsStore(state => state.skuList);
  const singleSku = useGoodsStore(state => state.singleSku);
  const supportWy = useGoodsStore(state => state.supportWy);
  const goodsState = useGoodsStore(state => state.state);
  const transportType = useGoodsStore(state => state.transportType);
  const freight = useGoodsStore(state => state.freight);
  const categoryId = useGoodsStore(state => state.categoryId);
  const categoryInfo = useGoodsStore(state => state.categoryInfo);
  const relationInfo = useGoodsStore(state => state.relationInfo);
  const goodsStore = useGoodsStore();

  const [showTransportType, setShowTransportType] = useState(false);

  const isWuyuGoods = useGoodsStore(state => state.isWuyuGoods);

  const isOwnGoods = useMemo(() => {
    return goodsStore.isOwnGoods();
  }, [goodsStore.goodsType]);
  const isConsignmentGoods = useMemo(() => {
    return goodsStore.isConsignmentGoods();
  }, [goodsStore.goodsType]);
  const isEntrustedGoods = goodsType === '2';
  const isRecycleGoods = goodsType === '3';
  // 来源于自有商品
  const isFromOwnGoods = useMemo(() => {
    return Number(relationInfo.goodsType) === 0;
  }, [relationInfo.goodsType]);

  // 来源于寄售商品
  const isFromConsignmentGoods = useMemo(() => {
    if (creatGoodsType === '1') {
      // 创建场景 来源于受托商品 也是创建物鱼寄售
      return goodsType === '2';
    }
    return Number(relationInfo.goodsType) === 1;
  }, [relationInfo.goodsType, creatGoodsType]);

  const freightText = useMemo(() => {
    if (transportType === 0) {
      return '包邮（卖家承担运费）';
    }
    return '一口价: ¥ ' + freight;
  }, [transportType, freight]);

  // 附件
  const attachmentStr = useMemo(() => {
    let _attachment;
    if (skuList.length === 0) {
      _attachment = singleSku.attachment;
    } else {
      _attachment = skuList[0].attachment;
    }

    if (_attachment) {
      const list = JSON.parse(_attachment);
      if (list?.length > 0) {
        return list
          .filter(item => item && item?.value)
          .map(item => {
            if (item?.data) {
              return `${item.key}（${item.data}）`;
            }
            return item.key;
          })
          .join('，');
      }
    }
    return null;
  }, [skuList, singleSku]);

  // 商品所在地
  const addressStr = useGoodsStore(state => {
    if (state.addressDto) {
      if (state.addressDto.provinceName && state.addressDto.cityName && state.addressDto.areaName) {
        if (state.addressDto.cityName === '市辖区') {
          return `${state.addressDto.provinceName} ${state.addressDto.areaName}`;
        }
        return `${state.addressDto.provinceName} ${state.addressDto.cityName} ${state.addressDto.areaName}`;
      }
      return undefined;
    }
    return undefined;
  });

  // 上下架状态
  const handleGoodsStateChange = (checked: boolean) => {
    setGoodsState({
      state: checked ? 1 : 2,
    });
  };

  const handleTransportTypeConfirm = (_type: number, _freight: number) => {
    setGoodsState({
      transportType: _type,
      freight: _freight,
    });
  };

  const goodsConsignmentPriceText = useMemo(() => {
    if (skuList.length > 1) {
      if (skuList.some(item => item.goodsConsignmentPrice === '')) {
        // 每个sku 都有 价格时候, 展示最高价和最低价
        return '';
      }
      const maxPrice = Math.max(...skuList.map(item => Number(item.goodsConsignmentPrice)));
      const minPrice = Math.min(...skuList.map(item => Number(item.goodsConsignmentPrice)));
      if (maxPrice === minPrice) {
        return `¥${maxPrice}`;
      }
      return `¥${minPrice} - ¥${maxPrice}`;
    }
    return '';
  }, [skuList]);

  // 成本价
  const costPriceText = useMemo(() => {
    if (skuList.length > 1) {
      // 每个sku 都有 价格时候, 展示最高价和最低价
      const list = skuList.filter(item => item.costPrice !== '');
      if (list.length === 0) {
        return '';
      }
      if (list.length === 1) {
        return `¥${list[0].costPrice || 0}`;
      }

      const maxPrice = Math.max(...list.map(item => Number(item.costPrice || 0)));
      const minPrice = Math.min(...list.map(item => Number(item.costPrice || 0)));
      if (maxPrice === minPrice) {
        return `¥${maxPrice}`;
      }
      return `¥${minPrice} - ¥${maxPrice}`;
    }
    return '';
  }, [skuList]);

  const pubPriceText = useMemo(() => {
    if (skuList.length > 1) {
      // 每个sku 都有 价格时候, 展示最高价和最低价
      // if (skuList.some(item => item.pubPrice === '')) {
      //   return '';
      // }
      const list = skuList.filter(item => item.pubPrice !== '');
      if (list.length === 0) {
        return '';
      }
      if (list.length === 1) {
        return `¥${list[0].pubPrice || 0}`;
      }

      const maxPrice = Math.max(...list.map(item => Number(item.pubPrice)));
      const minPrice = Math.min(...list.map(item => Number(item.pubPrice)));
      if (maxPrice === minPrice) {
        return `¥${maxPrice}`;
      }
      return `¥${minPrice} - ¥${maxPrice}`;
    }

    return '';
  }, [skuList]);

  const marketPriceText = useMemo(() => {
    if (skuList.length > 1) {
      // if (skuList.some(item => item.marketPrice === '')) {
      //   return '';
      // }
      const list = skuList.filter(item => item.marketPrice !== '');
      if (list.length === 0) {
        return '';
      }
      if (list.length === 1) {
        return `¥${list[0].marketPrice || 0}`;
      }

      const maxPrice = Math.max(...list.map(item => Number(item.marketPrice)));
      const minPrice = Math.min(...list.map(item => Number(item.marketPrice)));
      if (maxPrice === minPrice) {
        return `¥${maxPrice}`;
      }
      return `¥${minPrice} - ¥${maxPrice}`;
    }
    return '';
  }, [skuList]);

  const inventoryCountText = useMemo(() => {
    if (skuList.length > 0) {
      const list = skuList.filter(
        item =>
          item.inventoryCount &&
          item.inventoryCount !== 'null' &&
          item.inventoryCount !== 'undefined',
      );
      if (list.length > 0) {
        return list.reduce((acc, cur) => acc + Number(cur.inventoryCount), 0);
      }
    }
    return '--';
  }, [skuList]);

  const sku = useMemo(() => {
    if (skuList.length === 0) {
      return singleSku;
    }
    return skuList[0];
  }, [skuList, singleSku]);

  const gotoSpecPage = useCallback(() => {
    if (isEntrustedGoods) {
      navigateTo({
        url: '/pages/workspace/library/edit/spec-info',
      });
    } else {
      navigateTo({
        url: `/pages/goods/create/spec/index?goodsType=${goodsType}`,
      });
    }
  }, [isEntrustedGoods]);

  const handleInputChange = (value: string, key: string) => {
    console.log('🚀 ~ handleInputChange ~ value:', value, typeof value);
    if (skuList.length === 0) {
      setGoodsState({
        singleSku: {
          ...singleSku,
          [key]: value,
        },
      });
    } else if (skuList.length === 1) {
      // 列表
      setGoodsState({
        skuList: [
          {
            ...sku,
            [key]: value,
          },
        ],
      });
    }
    return value;
  };
  console.log('🚀 ~ GoodsSpec ~ creatGoodsType:', isFromConsignmentGoods, isEntrustedGoods);

  return (
    <Block className="mt-13">
      <SFKeyValue
        title={
          isConsignmentGoods && !isEntrustedGoods && !isFromConsignmentGoods ? '寄售价' : '同行价'
        }
        required={!isRecycleGoods}
        onClick={skuList.length > 1 ? gotoSpecPage : undefined}
      >
        <View className="flex flex-row items-center">
          {skuList.length <= 1 && <Text className="font-semibold text-black text-14">¥ </Text>}
          {skuList.length > 1 ? (
            <View className="flex flex-row items-center">
              <Text
                className={classNames(
                  'text-14 font-medium mr-8',
                  pubPriceText ? 'text-2C2A2D' : 'text-BDBDBD',
                )}
              >
                {pubPriceText || '请输入'}
              </Text>
              <SvgImage name="svg_right-arrow" className="h-12 w-7" />
            </View>
          ) : (
            <Input
              type="digit"
              placeholder="请输入"
              className={classNames('ml-4 text-14 text-2C2A2D text-right', {
                'min-w-40': isRN,
                'w-80': isWeapp,
              })}
              placeholderClass="text-14 text-BDBDBD"
              value={sku.pubPrice}
              onInput={e => handleInputChange(e.detail.value, 'pubPrice')}
            />
          )}
        </View>
      </SFKeyValue>
      <SFKeyValue required title="库存" onClick={skuList.length > 1 ? gotoSpecPage : undefined}>
        {skuList.length > 1 ? (
          <View className="flex flex-row items-center">
            <Text className={classNames('text-14 font-medium mr-8', 'text-2C2A2D')}>
              {/* {skuList.reduce((acc, cur) => acc + Number(cur.inventoryCount), 0)} */}
              {inventoryCountText}
            </Text>
            <SvgImage name="svg_right-arrow" className="h-12 w-7" />
          </View>
        ) : (
          <Input
            type="number"
            placeholder="请输入"
            className={classNames('ml-4 text-14 text-2C2A2D h-48 text-right', {
              'min-w-40': isRN,
              'w-80': isWeapp,
            })}
            value={sku.inventoryCount}
            placeholderClass="text-14 text-BDBDBD"
            onInput={e => handleInputChange(e.detail.value, 'inventoryCount')}
          />
        )}
      </SFKeyValue>
    </Block>
  );
};

export default React.memo(GoodsSpec);
