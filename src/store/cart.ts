import request from '@/utils/request';
import { create } from 'zustand';

export interface ICartItem {
  amountPrice: number /** 产品金额价格 */;
  brandId: number /** 品牌ID */;
  brandName: string /** 品牌名称（中文） */;
  brandEnName: string /** 品牌名称（英文） */;
  buyCount: number /** 购买数量 */;
  canBuyCount: number /** 可购买数量 */;
  id: string /** 产品ID */;
  marketPrice: number /** 市场价格 */;
  pubPrice: number /** 公布价格 */;
  selected: boolean /** 是否被选中 */;
  skuId: number /** SKU ID，可能为 null */;
  skuImage: string | null /** SKU 图片，可能为 null */;
  spec: string /** 规格，可能为 null */;
  spuId: number /** SPU ID */;
  spuImage: string /** SPU 图片 */;
  spuName: string /** SPU 名称 */;
  state: number /** 状态 */;
}

export interface ICartStoreItem {
  storeId: number; // 商店ID
  storeName: string; // 商店名称
  storeLogo: string; // 商店Logo
  supportWy: 0 | 1; // 是否支持物鱼宝 1是 0否
  cartItemList: ICartItem[]; // 购物车项列表
}

interface ICartState {
  list: ICartStoreItem[];
  loadData: () => void;
}

export const useCartStore = create<ICartState>((set, get) => ({
  list: [],

  loadData: async () => {
    const { err, res } = await request.get<ICartStoreItem[]>(
      'trade-service/v1/shoppingCart/cartList',
    );
    if (!err) {
      set({
        list: res,
      });
    }
  },

  pay: async () => {},
}));
