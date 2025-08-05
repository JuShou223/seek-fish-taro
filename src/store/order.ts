import { IGoodsDetail, IGoodsSkuDto } from '@/pages/goods/detail/hook';
import { IAddress } from '@/pages/order/address/hook';
import { useUserStore } from '@/store/user';
import { IShopInfo } from '@/types/goods';
import request from '@/utils/request';
import { navigateTo, navigateWithParams } from '@/utils/router';
import Taro from '@tarojs/taro';
import { create } from 'zustand';
import { pay } from '@/utils/pay';
import { DELIVER_METHOD_ENUM, IOrderListItem } from '@/pages/order/types';
import { IPaymentCardInfo } from '@/pages/user/types';
import { useAccountStore } from '@/store/account';

export enum PayMethod {
  HuiFuWxPay = 1,
  HuiFuAliPay = 2,
  wallet = 3,
  LargeTransfer = 4,
}

export const PayMethodMap: Record<
  PayMethod,
  { title: string; icon: any; value?: string; bind?: boolean }
> = {
  [PayMethod.wallet]: {
    title: '物鱼钱包',
    icon: 'svg_seek-fish-wallet',
  },
  [PayMethod.HuiFuAliPay]: {
    title: '支付宝',
    icon: 'svg_alipay',
    // bind: false,
  },
  [PayMethod.HuiFuWxPay]: {
    title: '微信',
    icon: 'svg_wechat',
  },
  [PayMethod.LargeTransfer]: {
    title: '银行大额转账',
    icon: 'svg_bank-card',
  },
};

export interface IOrderGoods {
  brandEnName: string; // 品牌英文名称
  brandId: number; // 品牌ID
  brandName: string; // 品牌名称
  buyCount: number; // 购买数量
  categoryId: number; // 类别ID
  categoryName: string; // 类别名称
  goodsAmount: number; // 商品金额
  goodsName: string; // 商品名称
  marketPrice: number; // 市场价格
  merchantId: number; // 商家ID
  pubPrice: number; // 发布价格
  shippingAmount: number; // 运费
  shoppingCartGoodsKey: string | null; // 购物车商品键
  skuId: number; // SKU ID
  specName: string | null; // 规格名称
  spuId: number; // SPU ID
  spuImageUrl: string; // SPU 图片URL
  spuName: string; // SPU 名称
  wybAmount: number; // Wyb 金额
}

interface IPayConfirmGoods {
  buyCount: number;
  selectWy: 0 | 1;
  skuId: number;
}

interface IOrderStore {
  goodsList: IOrderGoods[];
  checkoutId: string;
  userAddressId?: number;
  deliveryTypeCode?: DELIVER_METHOD_ENUM;
  storeDTO?: IShopInfo;
  address?: IAddress;
  total: number;
  goodsPrice: number;
  shippingFee: number;
  isWuYu: 0 | 1; // 是否支持物鱼宝
  wuYuFee: number;
  amountPrice: number;
  orderSn: string;
  orderId: number;
  settlementType: 'POST_PAYMENT' | 'PREPAYMENT'; // 结算方式 先货后款 | 先款后货

  currentPayMethod?: PayMethod;
  orderList: IOrderListItem[];
  selectAddressTarget?: undefined | 'orderList' | 'orderDetail' | 'refundDetail'; // 触发选择地址的来源

  currentBank?: IPaymentCardInfo;

  checkoutParams: {
    storeId: number;
    goodsList: IPayConfirmGoods[];
  };

  handleBuy: (storeId: number, goodsList: IPayConfirmGoods[]) => void;
  checkout: (storeId: number, goodsList: IPayConfirmGoods[]) => Promise<void>;
  submit: (isPay?: boolean) => Promise<void>;
  resetData: () => void;
  getDefaultAddress: () => Promise<void>;
}

export const SettlementTypeMap = {
  POST_PAYMENT: '先货后款',
  PREPAYMENT: '先款后货',
};

export const useOrderStore = create<IOrderStore>((set, get) => ({
  goodsList: [],
  checkoutId: '',
  userAddressId: undefined,
  storeDTO: undefined,
  address: undefined,
  settlementType: 'POST_PAYMENT',
  deliveryTypeCode: DELIVER_METHOD_ENUM.EXPRESS,
  total: 0,
  goodsPrice: 0,
  shippingFee: 0,
  isWuYu: 0,
  wuYuFee: 0,
  amountPrice: 0,
  currentPayMethod: undefined,
  orderSn: '',
  orderId: 0,
  orderList: [],
  currentBank: undefined,
  selectAddressTarget: undefined,
  checkoutParams: {
    storeId: 0,
    goodsList: [],
  },

  resetData: () => {
    set({
      goodsList: [],
      checkoutId: '',
      userAddressId: undefined,
      storeDTO: undefined,
      address: undefined,
      deliveryTypeCode: DELIVER_METHOD_ENUM.EXPRESS,
      settlementType: 'POST_PAYMENT',
      total: 0,
      goodsPrice: 0,
      shippingFee: 0,
      wuYuFee: 0,
      amountPrice: 0,
      currentPayMethod: undefined,
      selectAddressTarget: undefined,
      orderSn: '',
      orderId: 0,
      currentBank: undefined,
    });
  },
  handleBuy(storeId: number, goodsList: IPayConfirmGoods[]) {
    get().resetData();
    // 跳转至确认订单页面
    navigateWithParams('/pages/order/confirm/index', {
      storeId,
      goodsList,
    });
  },
  getDefaultAddress: async () => {
    // 获取默认收货地址
    const { err, res } = await request.post<IAddress>(
      'member-service/userAddresses/getUserDefaultAddress',
      {
        addressType: 1,
      },
    );
    if (res) {
      console.log('🚀 ~ getDefaultAddress: ~ res:', res);
      set({ address: res });
    }
  },

  checkout: async (storeId: number, goodsList: IPayConfirmGoods[]) => {
    // 保存结算参数
    set({
      checkoutParams: {
        storeId,
        goodsList,
      },
    });

    const { err, res } = await request.post('trade-service/v1/orderCore/checkout', {
      storeId,
      goodsList,
    });
    if (res) {
      const {
        checkoutId,
        total,
        goodsPrice,
        shippingFee,
        wuYuFee,
        isWuYu,
        amountPrice,
        goodsInfoList,
        storeLogoUrl,
        storeName,
      } = res;

      // 账户余额
      const depoBalance = useAccountStore.getState().depoBalance;
      const currentPayMethod = get().currentPayMethod
        ? get().currentPayMethod
        : depoBalance > amountPrice // 如果账户余额大于订单金额，则默认选中物鱼钱包
          ? PayMethod.wallet
          : undefined;

      set({
        isWuYu,
        checkoutId,
        total,
        goodsPrice,
        shippingFee,
        wuYuFee,
        amountPrice,
        goodsList: goodsInfoList,
        currentPayMethod,
        storeDTO: {
          storeId, // 店铺ID
          storeName, // 店铺名称
          storeLogo: storeLogoUrl, // 店铺Logo
          saleQuantity: 0, // 销售数量
          userId: '', // 店铺userId
        },
      });
    }
  },

  submit: async (isPay = true, deliveryTypeCode = DELIVER_METHOD_ENUM.EXPRESS) => {
    if (!get().currentPayMethod) {
      return;
    }

    Taro.showLoading();
    let orderSn = get().orderSn;
    if (!orderSn) {
      const { err, res } = await request.post<{ orderSn: string; orderId: number }>(
        'trade-service/v1/orderCore/submit',
        {
          checkoutId: get().checkoutId,
          settlementType: get().settlementType,
          userId: useUserStore.getState().userid,
          userAddressId: get().userAddressId,
          deliveryTypeCode: get().deliveryTypeCode,
        },
      );

      const { orderSn: _orderSn = '', orderId } = res || {};
      set({ orderSn: _orderSn, orderId });
      orderSn = _orderSn;
    }

    if (!orderSn) {
      Taro.hideLoading();
      return;
    }

    // 物鱼钱包取消支付时，生单但不支付
    if (isPay) {
      await pay({
        orderSn,
        orderId: get().orderId,
        payMethod: get().currentPayMethod!,
        amount: get().amountPrice,
        applyId: get().currentBank?.id,
      });
    }
    Taro.hideLoading();
  },
}));
