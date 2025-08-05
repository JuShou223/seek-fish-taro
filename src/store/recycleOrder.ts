/*
 * @Author: bruce
 * @Date: 2025-02-15 17:16:50
 * @FilePath: /seek-fish-taro/src/store/recycleOrder.ts
 * @Description:
 */
import goods from '@/constants/svg/goods';
import { useUserStore } from '@/store/user';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import Taro from '@tarojs/taro';
import { create } from 'zustand';

interface IRecycleOrderState {
  recycleGoodsInfo: any;
  setState: (newState: Partial<IRecycleOrderState>) => void; // 更新
  setGoodsInfo: (data: any) => void;
}

export const useRecycleOrderStore = create<IRecycleOrderState>()((set, get) => ({
  recycleGoodsInfo: null,
  setState: (newState: Partial<IRecycleOrderState>) => {
    set(() => ({ ...newState }));
  },
  setGoodsInfo: (data: any) => {
    const { goodsInfo } = data;
    if (!goodsInfo) return;
    const len = goodsInfo.skuList.length;
    const spuImage = goodsInfo.spuImages[0];
    console.log('2222', spuImage);
    goodsInfo.skuList.forEach(item => {
      item['goodsName'] = goodsInfo.goodsName;
      item['pubPrice'] = item.pubPrice ? item.pubPrice : '';
      if (item.skuImageUrl) {
        item['skuImageUrl'] = item.skuImageUrl;
      } else {
        item['spuImageUrl'] = spuImage;
        item['skuImageUrl'] = '';
      }
    });
    goodsInfo['skuDtoList'] = goodsInfo.skuList || [];
    goodsInfo['goodsType'] = 0;
    console.log('goodsInfo:', goodsInfo);
    // url集合
    // url集合
    set(() => ({ recycleGoodsInfo: goodsInfo }));
  },
}));
