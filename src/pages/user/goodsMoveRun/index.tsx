import SFLayout from '@/layouts';
import { Text, View, Image } from '@tarojs/components';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import React, { useCallback, useEffect, useState } from 'react';
import { TaroStorageSync } from '@/libs/taroStorage';
import SvgImage from '@/components/base/SvgImage';
import request from '@/utils/request';
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import { useRouter } from '@tarojs/taro';
import { showSuccess } from '@/utils/toast';
import { navigateBack } from '@/utils/router';
import { emit } from '@/libs/eventBus';

export default function GoodsMove() {
  const { type = 'library' } = useRouter<{
    type: string;
  }>().params;

  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 0 });
  const [runIndex, setRunIndex] = useState(0);
  const [goodsMoveRunIds, setGoodsMoveRunIds] = useState([]);

  const startTask = useCallback(async () => {
    let successNum = 0;
    let errorNum = 0;
    for (let i = 0; i < goodsMoveRunIds.length; i++) {
      const { res } = await request.post<IGoodsDetail>(
        `goods-service/wgGoodsSpu/getDetail?id=${goodsMoveRunIds[i]}`,
        {},
      );
      if (res) {
        const body: any = {
          wgGoodsId: res.goodsId,
          brandId: res.brandId,
          categoryId: res.categoryId,
          goodsName: res.goodsName,
          spuDetailImages: [],
          params: res.params ? JSON.parse(res.params as any) : {},
          description: '',
          specName: res?.specName?.length ? res.specName : [],
          specPoolList: res.specPoolList || [],
          goodsDetails: '',
          addressDto: res.addressDto,
          spuModel: res.spuModel,
          skuList: res.skusDtoList.map(item => ({
            pubPrice: item.pubPrice?.toString() || '',
            marketPrice: item.marketPrice?.toString() || '',
            inventoryCount: item.inventoryCount,
            costPrice: '',
            skuCode: '',
            spec: item.spec,
            attachment: item?.attachment || '[{"key":"无附件","value":true,"data":""}]',
          })),
        };
        if (res?.images?.length > 0) {
          body.spuImage = res.images[0].id;
          body.spuImages = res.images.map(item => item.id);
        }
        if (body.goodsName.length > 60) {
          body.goodsName = body.goodsName.substring(0, 60);
        }
        if (type === 'library') {
          body.goodsType = 0;
          const { err } = await request.post('goods-service/goodsSpu/addConsignmentSpu', body);
          if (err) {
            errorNum++;
          } else {
            successNum++;
          }
        } else if (type === 'wuyu') {
          body.supportWy = 0;
          body.transportType = 0;
          body.state = 2;
          const { err } = await request.post('goods-service/goodsSpu/addSpu', body);
          if (err) {
            errorNum++;
          } else {
            successNum++;
          }
        }
      }
      setRunIndex(i + 1);
    }
    setTimeout(() => {
      showSuccess(`导入结束，成功${successNum}条，失败${errorNum}条`);
      setTimeout(() => {
        emit('refresh-goodsMove-page');
        navigateBack();
      }, 2500);
    }, 1500);
  }, [goodsMoveRunIds, type]);

  const init = () => {
    const _goodsMoveRunIds = TaroStorageSync.getItem('goodsMoveRunIds');
    console.log(_goodsMoveRunIds);
    setGoodsMoveRunIds(_goodsMoveRunIds);
  };

  useEffect(() => {
    setTimeout(() => {
      init();
    }, 500);
  }, []);

  useEffect(() => {
    if (goodsMoveRunIds.length > 0) {
      startTask();
    }
  }, [goodsMoveRunIds, startTask]);

  return (
    <SFLayout
      navigationOptions={{
        title: '商品搬家',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border"
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="flex flex-col h-full items-center justify-center">
          <View>
            <SvgImage name="svg_loading" className="h-100 w-100" />
          </View>
          <View className="mt-40 pb-100">
            <Text>
              <Text>同步中……</Text>
              <Text>(</Text>
              <Text>{runIndex}</Text>
              <Text>/</Text>
              <Text>{goodsMoveRunIds.length}</Text>
              <Text>)</Text>
            </Text>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SFLayout>
  );
}
