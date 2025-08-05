/*
 * @Author: bruce
 * @Date: 2024-12-20 18:13:31
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/types/index.ts
 * @Description:
 */

export interface IRecycleGoodsItem {
  id: number;
  recycleNo: string;
  spuName: string;
  orderState: number;
  orderStateName: string;
  skuPic: string;
}
export interface IRecycleItem {
  id: number;
  recycleNo: string;
  recycleChannel: string;
  shippingCompanyCode: string;
  shippingCompanyName: string;
  payType: string;
  payVoucherImageList: number[];
  remarkImageList: number[];
  shippingNo: string;
  payTime: string;
  payVoucher: string;
  remarkPicture: string;
  remark: string;
  deleted?: boolean;
  gmtCreate?: string;
  gmtModified?: string;
  orderState: RECYLE_ORDER_STATS_ENUM;
  orderStateDesc?: string;
  goodsAmount?: number;
  skuList: IRecycleAddGoodsItem[];
}

// 弹窗商品数据结构
export interface IRecycleAddGoodsItem {
  quantity: number;
  amount: number;
  price: number;
  skuId: number;
  id: number;
  recycleId: number;
  recycleNo: string;
  categoryId: number;
  categoryName: string;
  brandId: number;
  brandName: string;
  brandNameEn: string;
  spuId: number;
  spuName: string;
  consignmentSpuId: number;
  skuCode: string;
  skuName: string;
  skuPic: string;
  skuProperties: string;
  refundQuantity: number;
  orderState: RECYLE_ORDER_STATS_ENUM;
  payState: string;
  payTime: string;
  deleted: number;
  version: number;
  gmtCreate: string;
  gmtModified: string;
}

// 回收订单状态枚举值
export enum RECYLE_ORDER_STATS_ENUM {
  WAIT_RECEIVE = 'WAIT_RECEIVE', // 待收货
  RECEIVED = 'RECEIVED', // 已签收
  CANCELED = 'CANCELED', // 已取消
}
