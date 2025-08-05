import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import { useGoodsStore } from '@/store';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { View } from '@tarojs/components';
import React, { useState } from 'react';

interface IProps {
  channel?: 'wuyu' | 'xianyu';
  success?: boolean;
  backStep?: () => void;
}

const GoodsPublishResult: React.FC<IProps> = ({ channel = 'wuyu', backStep }) => {
  const goodsStore = useGoodsStore();
  const success = useGoodsStore(state => state.publishStatus);

  const wyGoodsInfo = useGoodsStore(state => {
    const list = state.channelExtendList;
    if (list && list?.length > 0) {
      const wyInfo = list.find(item => item.channel === 0);
      return wyInfo;
    }
    return undefined;
  });

  const xyGoodsInfo: any = useGoodsStore(state => {
    const list = state.channelExtendList;
    if (list && list?.length > 0) {
      const xyInfo = list.find(item => item.channel === 1);
      return xyInfo;
    }
    return undefined;
  });

  if (goodsStore.isOwnGoods()) {
    const allCom = () => (
      <View className="w-full px-8 flex flex-col box-border">
        <View className="flex flex-col items-center w-full bg-white rounded-4 box-border px-8 py-40 mt-12">
          <View className="flex flex-row items-center">
            <View className="text-13 text-2C2A2D font-medium ml-12">商品发布</View>
          </View>
          <SvgImage name="svg_goods_create_fail" className="w-56 h-56 mt-27" />
          <View className="text-16 text-2C2A2D font-semibold mt-12">
            {'发布失败，' + goodsStore.failReason}
          </View>
          <SFButton
            width="none"
            size="custom"
            type="black"
            className="w-200 mt-12 text-12 h-32 font-medium"
            onClick={() => {
              backStep?.();
            }}
          >
            返回上一步
          </SFButton>
        </View>
      </View>
    );
    const wyCom = () => (
      <View className="w-full px-8 flex flex-col box-border">
        <View className="flex flex-col items-center w-full bg-white rounded-4 box-border px-8 py-40 mt-12">
          <View className="flex flex-row items-center">
            <SvgImage name="svg_workspace_wuyu" className="w-24 h-24" />
            <View className="text-13 text-2C2A2D font-medium ml-12">商品发布到物鱼店铺</View>
          </View>
          <SvgImage
            name={success ? 'svg_goods_create_success' : 'svg_goods_create_fail'}
            className="w-56 h-56 mt-27"
          />
          <View className="text-16 text-2C2A2D font-semibold mt-12">
            {success ? '发布成功' : '发布失败，' + goodsStore.failReason}
          </View>
          <SFButton
            width="none"
            size="custom"
            type="black"
            className="w-200 mt-12 text-12 h-32 font-medium"
            onClick={() => {
              if (success) {
                navigateWithParams(
                  '/pages/goods/create/index',
                  {
                    id: wyGoodsInfo?.goodsId,
                  },
                  { type: 'redirectTo' },
                );
              } else {
                backStep?.();
              }
            }}
          >
            {success ? '立即查看商品 ' : '返回上一步'}
          </SFButton>
        </View>
      </View>
    );
    const xyCom = () => (
      <View className="w-full px-8 flex flex-col box-border">
        <View className="flex flex-col items-center w-full bg-white rounded-4 box-border px-8 py-40 mt-12">
          <View className="flex flex-row items-center">
            <SvgImage name="svg_workspace_xianyu" className="w-24 h-24" />
            <View className="text-13 text-2C2A2D font-medium ml-12">商品发布到闲鱼严选</View>
          </View>
          <SvgImage
            name={
              xyGoodsInfo?.publishStatus === 1
                ? 'svg_goods_create_success'
                : 'svg_goods_create_fail'
            }
            className="w-56 h-56 mt-27"
          />
          <View className="text-16 text-2C2A2D font-semibold mt-12">
            {xyGoodsInfo?.publishStatus === 1 ? '发布成功' : '发布失败，' + xyGoodsInfo.failReason}
          </View>
          <SFButton
            width="none"
            size="custom"
            type="black"
            className="w-200 mt-12 text-12 h-32 font-medium"
            onClick={() => {
              if (xyGoodsInfo?.publishStatus === 1) {
                navigateWithParams(
                  '/pages/goods/create/index',
                  {
                    id: xyGoodsInfo?.goodsId,
                  },
                  { type: 'redirectTo' },
                );
              } else {
                backStep?.();
              }
            }}
          >
            {xyGoodsInfo?.publishStatus === 1 ? '立即查看商品 ' : '返回上一步'}
          </SFButton>
        </View>
      </View>
    );
    return success ? (
      <View>
        {wyGoodsInfo && wyCom()}
        {xyGoodsInfo && xyCom()}
      </View>
    ) : (
      allCom()
    );
  }
  return (
    <View className="w-full px-8 flex flex-col box-border">
      <View className="flex flex-col items-center w-full bg-white rounded-4 box-border px-8 pb-50 mt-12">
        <SvgImage
          name={success ? 'svg_goods_create_success' : 'svg_goods_create_fail'}
          className="w-56 h-56 mt-98"
        />
        <View className="text-16 text-2C2A2D font-semibold mt-12">
          {success ? '寄售商品提交成功！' : '寄售商品提交失败！'}
        </View>
        <View className="flex flex-row justify-center mt-12">
          <SFButton
            width="none"
            type="black"
            plain
            className="w-128 mr-16"
            onClick={() => {
              navigateWithParams(
                '/pages/workspace/library/create/index',
                {
                  goodsType: 1,
                },
                { type: 'redirectTo' },
              );
            }}
          >
            继续创建
          </SFButton>
          <SFButton
            width="none"
            type="black"
            className="w-128"
            onClick={() => {
              navigateWithParams(
                '/pages/workspace/library/detail/index',
                {
                  spuId: goodsStore.id,
                },
                { type: 'redirectTo' },
              );
            }}
          >
            查看商品
          </SFButton>
        </View>
      </View>
    </View>
  );
};

export default React.memo(GoodsPublishResult);
