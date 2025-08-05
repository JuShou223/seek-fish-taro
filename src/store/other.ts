/**
 * 用于存储不知道放在哪里的边角料全局变量
 */
import { create } from 'zustand';
import request from '@/utils/request';

interface OtherState {
  viewImageUrls: string[];
  dictCs: any[];
}

const OTHER_STATE: OtherState = {
  viewImageUrls: [],
  dictCs: [],
};

export const useOtherStore = create<OtherState>()((set, get) => ({
  ...OTHER_STATE,
  setState: (newState: Partial<OtherState>) => {
    set(() => ({ ...newState }));
  },
  initDictCs: async () => {
    const { err, res } = await request.post<any>(
      'goods-service/dynamicParam/mobile/dict/pageList',
      {
        page: 1,
        limit: 1000,
        confParamId: 35,
      },
    );
    console.log('initDictCs', err, res);
    if (!err && res) {
      set({
        dictCs: res.result || [],
      });
    }
  },
}));
