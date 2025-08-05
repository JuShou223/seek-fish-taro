import SFLayout from '@/layouts';
import { Text, View, ScrollView } from '@tarojs/components';
import React, { useCallback, useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { useOtherStore } from '@/store';
import SFImage from '@/components/SFImage';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { navigateTo } from '@/utils/router';

export default function Library() {
  const [specList, setSpecList] = useState([]);
  const [orderState, setOrderState] = useState('');
  const [specName, setSpecName] = useState('');
  const { params } = Taro.useRouter();

  const getData = useCallback(() => {
    Taro.showLoading();
    const { spuId } = params;
    if (!spuId) return;
    // 查询商品信息
    request
      .get('goods-service/goodsSpu/getSpuDetail', {
        id: parseInt(spuId),
      })
      .then(res => {
        setOrderState(res?.res?.consignmentOrder?.consignmentState);
        setSpecName((res?.res?.specName || []).join('/'));
        const skuDtoList: any = res?.res?.skuDtoList;
        if (!skuDtoList || !skuDtoList.length) throw new Error('查询商品规格信息出错');
        setSpecList(skuDtoList);
        Taro.hideLoading();
      })
      .catch(err => {
        Taro.hideLoading();
      });
  }, []);

  useEffect(() => {
    getData();
  }, []);

  const toViewImages = (urls: string[]) => {
    if (urls && urls.length) {
      useOtherStore.setState(() => ({
        viewImageUrls: urls,
      }));
      navigateTo({
        url: '/pages/universal/viewImages/index?index=0',
      });
    }
  };

  const cardClass = 'mx-8 px-8 py-12 bg-FFFFFF rounded-4';

  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 0 });

  const renderHeaderItem = (title: string, width: number) => {
    return (
      <View
        style={{ width: width }}
        className="flex flex-row items-center mr-8 box-border shrink-0"
      >
        <Text className="text-14 text-6A6A6A font-medium shrink-0">{title}</Text>
      </View>
    );
  };

  const renderTextBlock = (value: string | undefined, width: number) => {
    return (
      <View
        className="flex flex-row items-center h-32 box-border mr-8 shrink-0"
        style={{ width: width }}
      >
        <Text className="text-14 text-2C2A2D font-medium">{value}</Text>
      </View>
    );
  };

  const renderImageBlock = (urls: string[] | undefined, marginRight: number = 0) => {
    const oneUrl = urls && urls.length >= 1 ? urls[0] : '';
    return urls && urls.length > 0 ? (
      <View
        className="w-32 h-32 relative"
        style={{ marginRight }}
        onClick={() => toViewImages(urls)}
      >
        <SFImage cdnWidth={32} src={oneUrl} className="w-32 h-32" />
        {urls.length > 1 && (
          <View className="absolute top-0 left-0 w-32 h-32 bg-00000033 flex flex-row items-center justify-center">
            <Text className="text-12 text-white font-medium fish-text-shadow">+{urls?.length}</Text>
          </View>
        )}
      </View>
    ) : (
      <View className="w-32 h-32 relative" style={{ marginRight }}></View>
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

  const renderRow = (sku: any, index) => {
    return [
      <View key={sku.spec} className="px-10 pt-6 mt-6 mb-6" style="border-top: 1px solid #eeeeee">
        <Text className="text-16 text-2C2A2D font-medium">{sku.spec}</Text>
      </View>,
      <View key={'input-row' + 1} className="flex flex-row items-center px-10">
        {renderTextBlock(sku.pubPrice ? `￥${sku.pubPrice}` : '', 80)}
        {renderTextBlock(sku.marketPrice ? `￥${sku.marketPrice}` : '', 80)}
        {['WAIT_SHIP'].includes(orderState) && renderTextBlock(sku.waitdeliveNum || '0', 60)}
        {['WAIT_RECEIVE'].includes(orderState) && renderTextBlock(sku.passagenum || '0', 60)}
        {['COMPLETED', 'FINISH'].includes(orderState) &&
          renderTextBlock(sku.consigningnum || '0', 60)}
        {['COMPLETED', 'FINISH'].includes(orderState) && renderTextBlock(sku.settlednum || '0', 60)}
        {['COMPLETED', 'FINISH'].includes(orderState) && renderTextBlock(sku.cancelnum || '0', 60)}
        {renderTextBlock(sku.skuCode, 110)}
        {renderTextBlock(sku.goodsCode, 110)}
        {renderImageBlock(sku.barcode ? [sku.barcode] : [], 23)}
        {renderImageBlock(sku.skuImageList, 15)}
        <View className="flex flex-row">
          {sku.attachment ? (
            <View className="text-14 text-6A6A6A whitespace-nowrap">
              {attachmentStr(sku.attachment)}
            </View>
          ) : null}
        </View>
      </View>,
    ];
  };

  return (
    <SFLayout
      navigationOptions={{
        title: '商品规格',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border"
        // style={scrollStyle}
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-EFEFEF py-12" style="min-height: 100%">
          <View className={cardClass}>
            <View className="pb-12">
              <Text className="text-6A6A6A text-12">寄售商品不支持修改规格信息</Text>
            </View>
            <View className="pb-10">
              <Text className="font-medium text-16">{specName}</Text>
            </View>
            <ScrollView scrollX>
              <View className="flex flex-col box-border w-fit">
                <View className="flex flex-row items-center justify-start px-10 box-border">
                  {renderHeaderItem('寄售价', 80)}
                  {renderHeaderItem('公价', 80)}
                  {['WAIT_SHIP'].includes(orderState) && renderHeaderItem('待发货', 60)}
                  {['WAIT_RECEIVE'].includes(orderState) && renderHeaderItem('在途', 60)}
                  {['COMPLETED', 'FINISH'].includes(orderState) && renderHeaderItem('寄售中', 60)}
                  {['COMPLETED', 'FINISH'].includes(orderState) && renderHeaderItem('已结算', 60)}
                  {['COMPLETED', 'FINISH'].includes(orderState) && renderHeaderItem('已取消', 60)}
                  {renderHeaderItem('寄售码', 110)}
                  {renderHeaderItem('商品编码', 110)}
                  {renderHeaderItem('条形码', 50)}
                  {renderHeaderItem('图片', 37)}
                  {renderHeaderItem('附件', 74)}
                </View>
                {specList.map((item, index) => renderRow(item, index))}
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SFLayout>
  );
}
