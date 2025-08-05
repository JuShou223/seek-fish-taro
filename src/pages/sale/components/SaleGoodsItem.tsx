/*
 * @Author: bruce
 * @Date: 2024-12-06 21:39:38
 * @FilePath: /seek-fish-taro/src/pages/sale/components/SaleGoodsItem.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import SFSwipeAction, { ISwipeActionOption } from '@/components/SFSwipeAction';
import { emit } from '@/libs/eventBus';
import { IBrand } from '@/pages/goods/category/types';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { hoverWhite } from '@/style/tools';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import { showSuccess } from '@/utils/toast';
import { Swiper, SwiperItem, Text, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import React, { useCallback } from 'react';

interface ISaleGoodsItemProps {
  item: ISaleGoodsItem;
  swipeOptions: any;
}

const SaleGoodsItem: React.FC<ISaleGoodsItemProps> = ({ item, swipeOptions }) => {
  const handleRowClick = () => {
    navigateTo({
      // url: `/pages/goods/detail/index?id=${item.id}&preview=true`,
      url: `/pages/goods/create/index?id=${item.id}`,
      // url: `/pages/workspace/library/edit/index?id=${item.id}&goodsType=0`,
    });
  };

  // 商品状态 1上架 2下架:
  const toggleSpuStatus = async (spuStatus: 1 | 2) => {
    const { err, res } = await request.post('goods-service/goodsSpu/toggleSpuStatus', {
      id: item.id,
      spuStatus,
    });
    if (!err) {
      // 成功
      // showSuccess('操作成功');
      emit('refresh-sell-page');
    }
  };

  const deleteGoods = async () => {
    Taro.showLoading();
    const { err, res } = await request.post(`goods-service/goodsSpu/delete?id=${item.id}`);
    if (!err) {
      // 成功
      showSuccess('删除成功');
      emit('refresh-sell-page');
    }
    Taro.hideLoading();
  };

  const handleOptionsClick = useCallback((options: ISwipeActionOption) => {
    if (options.text === '下架') {
      // 下架
      toggleSpuStatus(2);
    } else if (options.text === '上架') {
      // 上架
      toggleSpuStatus(1);
    } else if (options.text === '预览') {
      // 预览
      navigateTo({
        url: `/pages/goods/detail/index?id=${item.id}&preview=true`,
      });
    } else if (options.text === '删除') {
      deleteGoods();
    }
  }, []);

  if (item.state === 3) {
    console.log('🚀 ~ SaleGoodsItem ~ item.approvalDesc:', item.approvalDesc);
    // 违规下架
    return (
      <SFSwipeAction
        key={item.id}
        options={swipeOptions}
        onClick={handleOptionsClick}
        disabled={!swipeOptions}
      >
        <View
          className="box-border flex flex-col w-full px-16 bg-white border-b-1px"
          {...hoverWhite}
          onClick={handleRowClick}
        >
          <View className="box-border flex flex-row items-center w-full h-88 shrink-0 border-b-1px">
            <SFImage className="w-64 h-64 shrink-0" src={item.spuImageUrl} cdnWidth={64} />
            <View className="flex flex-col ml-10">
              <View className="font-semibold text-2C2A2D text-16">{item.brandEnName}</View>
              <Text numberOfLines={2} className="mt-4 text-2C2A2D text-12 text-line-2">
                {item.brandName} {item.goodsName}
              </Text>
              <Text className="mt-4 font-semibold text-12 text-2C2A2D">¥ {item.pubPrice}</Text>
            </View>
          </View>
          <View className="box-border flex flex-row px-12 py-6">
            <Text className="text-12 text-2C2A2D">违规原因: {item.approvalDesc}</Text>
          </View>
        </View>
      </SFSwipeAction>
    );
  }

  return (
    <SFSwipeAction
      key={item.id}
      options={swipeOptions}
      onClick={handleOptionsClick}
      disabled={!swipeOptions}
    >
      <View
        className="box-border flex flex-row items-center w-screen px-16 bg-white h-88 shrink-0 border-b-1px tap-white"
        key={item.id}
        hoverStyle={{ backgroundColor: '#efefef' }}
        onClick={handleRowClick}
      >
        <View className="relative w-64 h-64">
          <SFImage className="w-64 h-64 shrink-0" src={item.spuImageUrl} cdnWidth={64} />
          {/* 寄售商品 */}
          {item.isConsignment && (
            <View className="absolute top-0 flex w-12 h-12 -right-1 z-1">
              <SvgImage name="svg_order_consignment" className="w-12 h-12" />
            </View>
          )}
          {/* 物鱼宝 */}
          {item.state === 1 && Number(item.supportWy) > 0 && (
            <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
              <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
            </View>
          )}
        </View>

        <View className="flex flex-col w-0 ml-10 grow">
          <View className="font-semibold text-2C2A2D text-16">{item.brandEnName}</View>
          <Text numberOfLines={2} className="mt-4 text-2C2A2D text-12 text-line-2">
            {item.brandName} {item.goodsName}
          </Text>
          <Text className="mt-4 font-semibold text-12 text-2C2A2D">¥ {item.pubPrice}</Text>
        </View>
      </View>
    </SFSwipeAction>
  );
};

export default React.memo(SaleGoodsItem);
