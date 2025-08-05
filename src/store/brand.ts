import { create } from 'zustand';
import request from '@/utils/request';
import type { IBrandResponse } from '@/pages/goods/category/types';
import Taro from '@tarojs/taro';

export const useBrandStore = create((set, get) => ({
  groupBrandList: [],
  hotBrandList: [],
  loadData: async () => {
    Taro.showLoading();
    const { err, res } = await request.get<IBrandResponse[]>(
      'goods-service/goodsBrand/queryAllBrandList',
    );
    if (!err && res) {
      set({
        groupBrandList: res.groupBrandList || [],
        hotBrandList: res.hotBrandList || [],
      });
    }
    Taro.hideLoading();
  },
}));
