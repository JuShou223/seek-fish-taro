/*
 * @Author: bruce
 * @Date: 2024-11-27 08:38:26
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/types/index.ts
 * @Description: 受托单
 */
// 受托订单状态枚举值
export enum ENTRUSTED_ORDER_STATS_ENUM {
  Unsettled = 'UNPAID', // 未结算
  Settled = 'SETTLED', // 已结算
  Cancelled = 'CANCEL', // 已取消
}

// 受托订单商品明细
export interface IEntrustedGoodsItem {
  spec: string;
  brandNameEn: string;
  afterSaleState: null;
  amount: number;
  brandId: null;
  brandName: null;
  cancelTime: null;
  categoryId: null;
  categoryName: null;
  deleted: number;
  deliveryTime: string;
  discountAmount: number;
  gmtCreate: string;
  closedTime: string; // 订单关闭时间
  gmtModified: string;
  goodsAmount: null;
  id: number;
  isFreeShipping: number;
  isWyb: number;
  orderId: number;
  orderNo: string;
  orderState: ENTRUSTED_ORDER_STATS_ENUM;
  orderStateName: string;
  payAmount: number;
  payState: string;
  payTime: string;
  price: number;
  goodAmount: number;
  quantity: number;
  refundAmount: number;
  refundNo: null;
  refundQuantity: number;
  returnTime: null;
  shippingAmount: number;
  shippingCompany: null;
  shippingNo: string;
  shippingState: string;
  shippingStateName: null;
  shippingTaxAmount: number;
  skuId: number;
  spuId: number;
  skuName: string;
  skuPic: string;
  skuProperties: null;
  version: number;
  wybAmount: number;
  wybState: null;
  skuCode: string; // 商品编码
  consignmentStoreName: string; // 寄售方
  goodsConsignmentPrice: number; // 寄售价
  consignmentCode: string; // 寄售码
  consignmentAmount: number;
  commissionOrderNo: string; // 寄售单编号
  commissionAmount: number; // 寄售价
  isConsignment: number; // 是否是寄售商品
  payTypeName: string; // 支付方式
  goodsName: string;
}

// 受托订单
export interface IEntrustedOrderListItem {
  commissionOrderNo: string;
  commissionStoreId: number;
  commissionStoreName: string;
  commissionUserId: number;
  consignmentLogo: string;
  consignmentName: string | null;
  consignmentStoreId: number;
  consignmentStoreName: string;
  consignmentUserId: number;
  deleted: number;
  gmtCreate: string;
  gmtModified: string;
  goodsAmount: number;
  id: number;
  isSettled: number;
  isWyStore: number;
  orderNo: string;
  orderState: string;
  orderStateName: string;
  payAmount: number;
  payId: number;
  payNo: string;
  payTime: string;
  payType: string;
  quantity: number;
  settledTime: string;
  shippingCompanyName: string;
  version: number;
  wyBaseId: number;
  wyBaseName: string;
  wybAmount: number;
  wybService: string;
  wybServiceList: string[];
  commissionOrderItemDtoList: IEntrustedGoodsItem[];
  consignmentAmount: number;
  commissionAmount: number; // 受托价格，寄售总价，合计
  cancelReasonDesc: string; //取消原因
  payTypeName: string;
}

// 结算订单
export interface IConsignListItem {
  commissionName: string;
  commissionOrderItemDtoList: IEntrustedGoodsItem[];
  commissionOrderNo: string;
  commissionStoreId: number;
  commissionStoreLogo: string;
  commissionStoreName: string;
  commissionUserId: number;
  consignmentName: string;
  consignmentStoreId: number;
  consignmentStoreName: string;
  consignmentTotalAmount: number;
  consignmentUserId: number;
  deleted: number;
  gmtCreate: string;
  gmtModified: string;
  goodsAmount: number;
  id: number;
  isWyStore: number;
  payFeeAmount: number;
  quantity: number;
  settleAmount: number;
  settleStatus: string;
  settledTime: string;
  skuPicList: string[];
  version: number;
}

export interface IWuBaseItem {
  warehouseName: string;
  id: number | null;
}

export interface IWuBaseInfo {
  checkBoxLabel: string[];
  checkBoxVal: number[] | string[];
  wuyuBaseInfo: IWuBaseItem;
  feeVal: number;
}

// 物鱼基地服务
export interface IWuYuServiceItem {
  code: string;
  message: string;
  checked: boolean;
}

interface IEntrusted {
  storeId: number;
  userId: number | null;
  storeName: string | null;
  storeLogo: string | null;
  saleQuantity: number | null;
}

interface IManageStore {
  storeId: number | null;
  userId: number | null;
  storeName: string | null;
  storeLogo: string | null;
  saleQuantity: number | null;
}

interface IStoreDTO {
  storeId: number;
  userId: number;
  storeName: string;
  storeLogo: string;
  saleQuantity: number;
}

// 商品选择弹窗
export interface IEntrustedGoodsItemPopup {
  spuId: number;
  skuId: number;
  skuName: string;
  price: number;
  approvalDesc: string;
  brandEnName: string;
  brandId: number;
  brandName: string;
  categoryId: number;
  categoryName: string;
  channelGoodsCount: number;
  consignmentStatus: string;
  entrusted: IEntrusted;
  favorite: number;
  freight: number;
  goodsChannel: number;
  goodsName: string;
  goodsType: number;
  id: number;
  manageStore: IManageStore;
  marketPrice: string;
  pubPrice: string;
  spuImage: number;
  spuImageUrl: string;
  state: number;
  storeDTO: IStoreDTO;
  supportWy: number;
  transportType: number;
}
