import React, { useMemo } from 'react';
import { View, Text, Button, Image, Input, ScrollView } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import Divider from '@/components/base/Divider';

import { hoverOpacity } from '@/style/tools';
import { useGoodsStore } from '@/store';
import { ISkuDto } from '@/store/goods';
import { chooseImageAndUpload } from '@/utils/tools';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import { useRouter } from '@tarojs/taro';

interface IDetailSpecProps extends IGlobalComponent {}

const DetailSpec: React.FC<IDetailSpecProps> = ({ className, style }) => {
  const { goodsType } = useRouter<{ goodsType: string }>().params;
  const rootClass = classNames('bg-white flex flex-col mt-16 mb-104 pb-32', className);
  const detailSpecText = useGoodsStore(state => state.specName.join('/'));
  const goodsStore = useGoodsStore();
  const skuList = useGoodsStore(state => state.skuList);
  const categoryInfo = useGoodsStore(state => state.categoryInfo);
  const relationInfo = useGoodsStore(state => state.relationInfo);

  const isRecycleGoods = goodsType === '3';

  const isConsignmentGoods = useMemo(() => {
    return goodsStore.isConsignmentGoods();
  }, [goodsStore.goodsType]);

  // 物鱼商品 - 自有商品
  const isFromOwnGoods = useMemo(() => {
    return Number(relationInfo.goodsType) === 0;
  }, [relationInfo.goodsType]);
  // 物鱼商品 寄售商品
  const isFromConsignmentGoods = useMemo(() => {
    return Number(relationInfo.goodsType) === 1;
  }, [relationInfo.goodsType]);

  const showCostPrice = useMemo(() => {
    // 物鱼寄售商品不显示成本价
    return !isFromConsignmentGoods && !goodsStore.isConsignmentGoods() && goodsType !== '2';
  }, [goodsStore.goodsType]);

  const renderHeaderItem = (title: string, required: boolean, width: number) => {
    return (
      <View
        style={{ width: width }}
        className="box-border flex flex-row items-center mr-8 shrink-0"
      >
        <Text className="font-medium text-14 text-6A6A6A shrink-0">
          {title}
          {required && <Text className="text-FF4848">*</Text>}
        </Text>
      </View>
    );
  };

  const handleInputChange = (value: string | number, sku: ISkuDto, index: number, key: string) => {
    useGoodsStore.setState(state => {
      skuList[index] = {
        ...sku,
        [key]: value,
      };
      return {
        skuList: [...skuList],
      };
    });
  };

  const renderInputBlock = (
    sku: ISkuDto,
    index: number,
    key: string,
    width: number,
    type: 'text' | 'digit' | 'number' = 'text',
  ) => {
    return (
      <View
        className="box-border h-32 p-6 mr-8 border border-solid border-D7D7D7 shrink-0"
        style={{ width: width }}
      >
        <Input
          type={type}
          className="h-20"
          placeholderClass="text-14 text-D7D7D7"
          placeholder="请输入"
          value={sku[key]}
          onInput={e => {
            handleInputChange(e.detail.value, sku, index, key);
            return e.detail.value;
          }}
        />
      </View>
    );
  };

  const renderImageBlock = (sku: ISkuDto, index: number) => {
    return (
      <View
        className="box-border flex flex-row items-center justify-center w-32 h-32 border border-solid border-D7D7D7 shrink-0 mr-13"
        {...hoverOpacity}
        onClick={() => {
          if (sku.skuImageUrlList?.length) {
            // 有图片了, 点击跳转到图片查看页面
            navigateTo({
              url: `/pages/goods/create/spec/album?skuIndex=${index}`,
            });
            return;
          }

          chooseImageAndUpload(9, true)
            .then(list => {
              const { url, id } = list[0];
              useGoodsStore.setState(state => {
                skuList[index] = {
                  ...sku,
                  skuImage: id,
                  skuImageUrl: url,
                  skuImageList: list.map(item => item.id),
                  skuImageUrlList: list.map(item => item.url),
                };
                return {
                  skuList: [...skuList],
                };
              });
            })
            .catch(e => {});
        }}
      >
        {sku.skuImageUrl ? (
          <View className="relative w-32 h-32">
            <SFImage cdnWidth={32} src={sku.skuImageUrl} className="w-32 h-32" />
            <View className="absolute top-0 left-0 flex flex-row items-center justify-center w-32 h-32 bg-00000033">
              <Text className="font-medium text-white text-12 fish-text-shadow">
                +{sku.skuImageUrlList?.length}
              </Text>
            </View>
          </View>
        ) : (
          <SvgImage name="svg_goods_create_plus-12" className="w-12 h-12" />
        )}
      </View>
    );
  };

  const attachmentStr = (_attachment?: string) => {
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
  };

  const renderTextBlock = (value: string | undefined, width: number) => {
    return (
      <View
        className="box-border flex flex-row items-center h-32 mr-8 shrink-0"
        style={{ width: width }}
      >
        <Text className="font-medium text-14 text-2C2A2D">{value}</Text>
      </View>
    );
  };

  const renderRow = (sku: ISkuDto, index) => {
    return [
      <View key={sku.spec} className="mt-12 mb-6">
        <Text className="font-medium text-16 text-2C2A2D">{sku.spec}</Text>
      </View>,
      <View key={'input-row' + 1} className="flex flex-row items-center ">
        {isFromConsignmentGoods && renderTextBlock(sku.skuCode, 110)}
        {isFromConsignmentGoods && renderTextBlock(`￥${sku.goodsConsignmentPrice}`, 80)}
        {showCostPrice && renderInputBlock(sku, index, 'costPrice', 60, 'digit')}
        {renderInputBlock(sku, index, 'pubPrice', 60, 'digit')}
        {renderInputBlock(sku, index, 'marketPrice', 60, 'digit')}
        {renderInputBlock(sku, index, 'inventoryCount', 60, 'number')}
        {!isFromConsignmentGoods && !isConsignmentGoods
          ? renderInputBlock(sku, index, 'skuCode', 78)
          : renderInputBlock(sku, index, 'goodsCode', 78)}
        {renderImageBlock(sku, index)}
        {categoryInfo?.isShowAttachment && (
          <View
            className="flex flex-row"
            {...hoverOpacity}
            onClick={() => {
              navigateTo({
                url: `/pages/goods/create/annex/index?index=${index}`,
              });
            }}
          >
            {sku.attachment ? (
              <View className="text-14 text-6A6A6A whitespace-nowrap">
                {attachmentStr(sku.attachment)}
              </View>
            ) : null}
            <View className="mx-8">
              <SvgImage name="svg_annex_modify" className="w-12 h-12" />
            </View>
          </View>
        )}
      </View>,
    ];
  };

  return (
    <View className={rootClass} style={style}>
      <View className="flex flex-row items-center h-40 px-10">
        <Text className="font-medium text-16 text-2C2A2D">详细规格</Text>
      </View>
      <Divider />

      <View className="px-10 py-10">
        <Text className="font-medium text-16 text-2C2A2D">{detailSpecText}</Text>
      </View>
      {/* <KeyboardAwareScrollView */}
      <ScrollView
        className="box-border w-screen"
        scrollX
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsHorizontalScrollIndicator={false}
      >
        <View className="box-border flex flex-col px-10">
          <View className="flex flex-row items-center justify-start">
            {isFromConsignmentGoods && renderHeaderItem('寄售码', false, 110)}
            {isFromConsignmentGoods && renderHeaderItem('寄售价', false, 80)}
            {showCostPrice && renderHeaderItem('成本价', isRecycleGoods, 60)}
            {renderHeaderItem(isConsignmentGoods ? '寄售价' : '同行价', !isRecycleGoods, 60)}
            {renderHeaderItem('公价', false, 60)}
            {renderHeaderItem('库存', true, 60)}
            {renderHeaderItem('商品编码', false, 78)}
            {renderHeaderItem('图片', false, 37)}
            {categoryInfo?.isShowAttachment && renderHeaderItem('附件', true, 74)}
          </View>
          {skuList.map((item, index) => renderRow(item, index))}
        </View>
      </ScrollView>
      {/* </KeyboardAwareScrollView> */}
    </View>
  );
};

export default React.memo(DetailSpec);
