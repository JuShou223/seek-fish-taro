/*
 * @Author: bruce
 * @Date: 2024-08-24 16:01:32
 * @FilePath: /seek-fish-taro/src/pages/order/types/index.ts
 * @Description:
 */
// 订单商品明细
export interface IGoodsItem {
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
  orderState: PURCHASE_ORDER_STATS_ENUM;
  orderStateName: string;
  payAmount: number;
  payState: string;
  payTime: string;
  price: number;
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
  tradeOrderRefundDto?: { refundDesc: string; refundNo: string };
  skuCode: string; // 商品编码
  isConsignment: number; // 是否寄售
  consignmentStoreName: string; // 寄售方
  goodsConsignmentPrice: number; // 寄售价
  consignmentCode: string; // 寄售码
}

// 订单
export interface IOrderListItem {
  acceptedTime: string;
  addressId: number;
  afterSaleState: string;
  amount: number;
  buyerId: number;
  buyerName: string;
  buyerStoreId: null;
  buyerStoreLogo: null;
  buyerStoreName: null;
  cancelTime: null;
  closedTime: null;
  completedTime: null;
  deleted: number;
  deletedTime: null;
  deliveryTime: string;
  discountAmount: number;
  gmtCreate: string;
  gmtModified: string;
  goodsAmount: number;
  id: number; // 订单ID
  isSeparateAccount: number;
  isWyb: number;
  orderItemDtoList: IGoodsItem[];
  orderNo: string;
  orderSource: string;
  orderState: PURCHASE_ORDER_STATS_ENUM;
  orderStateName: string;
  orderTag: string;
  orderType: string;
  payAmount: number;
  payId: number;
  payNo: string;
  paySeparateTime: null;
  payState: string;
  payStateName: string;
  payTime: string;
  payType: string;
  payTypeName: string;
  quantity: number;
  refundAmount: number;
  refundSeparateTime: null;
  refundShippingAddress: string;
  refundShippingCity: string;
  refundShippingCountry: string;
  refundShippingDistrict: string;
  refundShippingName: string;
  refundShippingPhone: string;
  refundShippingProvince: string;
  refundTime: null;
  remark: string;
  returnTime: null;
  sellerId: number; // 卖家ID
  sellerLogo: string;
  sellerName: string;
  settlementType: string;
  settlementTypeName: null;
  shippingAddress: string;
  shippingAddressId: number;
  shippingAmount: number;
  shippingCity: string;
  shippingCompanyCode: string;
  shippingCompanyName: string;
  shippingCountry: string;
  shippingDistrict: string;
  shippingName: string;
  shippingNo: string;
  shippingNote: string;
  shippingPackageVoMap: null;
  shippingPhone: string;
  shippingProvince: string;
  shippingState: string;
  shippingStateName: string;
  shippingTaxAmount: number;
  shippingZipCode: string;
  skuPicUrlList: null;
  storeId: number; // 店铺ID，与聊天的用户ID一致
  storeLogo: string;
  storeName: string;
  trackingNumber: string;
  version: number;
  wybAmount: number;
  wybOrderState: string;
  wybOrderStateName: string;
  wybState: null;
  cancelReason: string;
  settledTime: string;
  tradeOrderRefundDto: {
    refundDesc: string;
    refundNo: string;
    gmtCreate: string; // 退款申请时间
    refundTypeName: string; // 退款原因
    refundState: REFUND_STATS_ENUM;
    id: string;
    refundScene: IAfterSaleTypes;
    refundSceneDesc: string;
    refundStateDesc: string;
  };
  isSign: number; // 是否签收
  // 发货方式
  deliveryType: DELIVER_METHOD_ENUM;
}

export interface IBaseShippingInfo {
  shippingCompanyCode: string;
  shippingCompanyName: string;
  shippingNo: string;
}
// 包裹信息
export interface IShippingInfo extends IBaseShippingInfo {
  shippingAddress: string;
  shippingCity: string;
  shippingCountry: null | any;
  shippingDistrict: string;
  shippingName: string;
  shippingPhone: string;
  shippingProvince: string;
  state: string;
  stateName: string;
  tradeGoodsList: any[];
  nodeList: INodeListItem[];
}

export interface IWuyuNodeListItem {
  forwardLogisticsCode: null;
  forwardLogisticsNo: null;
  nodeDate: string;
  nodeFileList: any[];
  nodeName: string;
  nodeRemark: string;
  returnLogisticsCode: string;
  returnLogisticsNo: string;
  shippingNodeState: string;
}

export interface IWuyuGoodsItem {
  qcPassQuantity: number;
  quantity: number;
  returnQuantity: number;
  skuId: number;
  skuName: string;
  skuPic: string;
  nodeList: IWuyuNodeListItem[];
}

// 物鱼包裹信息
export interface IWyShippingInfo extends IBaseShippingInfo {
  shippingState: string;
  shippingStateName: string;
  itemList: IWuyuGoodsItem[];
}

// 物流轨迹
export interface INodeListItem {
  areaCode?: string;
  areaName?: string;
  context: string;
  status: string;
  statusCode?: string;
  time: string;
}

export interface IEnumItem {
  code: string;
  message: string;
}

export enum REFUND_STATS_ENUM {
  applying = 'APPLYING', // 申请中
  refunding = 'REFUNDING', // 退款中
  completed = 'COMPLETED', // 已完成
  rejected = 'REJECTED', // 已拒绝
  cancel = 'CANCEL', // 已取消
  tobeReturned = 'TOBERETURNED', // 待退货
  goodsReturnring = 'GOODSRETURNNING', // 退货中
  returnCompleted = 'RETURNCOMPLETED', // 退货成功
}

// 采购订单状态枚举值
export enum PURCHASE_ORDER_STATS_ENUM {
  PendingPayment = 'UNPAID', //待付款
  Cancelled = 'CANCELED', // 已取消
  PendingShipment = 'WAIT_SHIP', // 待发货
  PendingReceipt = 'WAIT_RECEIVE', // 待收货
  Completed = 'COMPLETED', // 已完成
  Renfunded = 'ORDER_REFUNDED', // 已退款
  ReturnRefunded = 'ORDER_RETURNED_REFUNDED', // 退货退款
  Received = 'RECEIVED', //已签收
  AfterSales = 'AFTER_SALES', // 退款/售后
  OrderRefunded = 'ORDER_REFUNDED', // 退款成功
}

// 订单按钮的枚举值，为区分不同action
export enum BTN_TYPE_ENUM {
  Payment = 0, //去付款
  Cancel = 1, // 取消
  ReceiveGoods = 2, // 收货
  SendGoods = 3, // 发货
  ApplyRefund = 4, // 申请退款
  GoodsReveived = 5, // 已收货
  Canceled = 6, // 已取消
  Refunding = 7, // 查看欠款去项
  ChangePrice = 8, // 改价
  HandleRefund = 9, // 处理退款
  ViewRefundDetail = 10, // 查看详情
  ConcatSaler = 11, // 联系卖家
  AfterRefund = 12, //售后退款
  HandleAfterRefund = 13, // 处理售后退款
  Default = -1,
}

// 订单页面类型
export enum PAGE_TYPE_ENUM {
  PURCHASE_ORDER = 1, // 采购订单
  SALE_ORDER = 2, // 售卖订单
  ENTRUST_ORDER = 3, // 受托订单
  CONSIGN_ORDER = 4, // 寄售订单
}

// 订单支付类型
export enum PAY_TYPE_ENUM {
  PURCHASE_ORDER = 1, // 采购订单
  ENTRUST_ORDER = 2, // 受托订单
}

// 原因弹窗
export enum POPUP_TYPE_ENUM {
  Cancel = 1, // 取消
  Refund = 2, // 退款
  Entrusted = 3, // 受托
}

// 改价弹窗
export enum PRICE_POPUP_TYPE_ENUM {
  Sale = 1, // 售卖订单
  Entrusted = 2, // 受托订单
  Recycle = 3, // 回收订单
}

type IBtnStyle = 'bg-full' | 'line' | 'disabled';

export interface IBtnItem {
  btnType: BTN_TYPE_ENUM;
  code: string;
  label: string;
  btnStyle: IBtnStyle;
  sort: number; // 排序值，值越小越靠左
  relationStatusList: any[]; // 关联订单状态
  refundShow: boolean; //
  returnStatusList?: any[]; // 关联退款状态
  isDelete: boolean; // 订单列表非全部tab下操作成功后删除当前订单，其余正常刷新
}

// 售后类型
export enum IAfterSaleTypes {
  REFUND_ONLY = 'REFUND_ONLY', // 退款
  RETURN_REFUND = 'RETURN_REFUND', // 退货退款
}

// 配送方式
export enum DELIVER_METHOD_ENUM {
  EXPRESS = 'EXPRESS', // 快递
  SELFPICKUP = 'SELFPICKUP', // 自提
}

// 包裹类型
export enum PACKAGE_TYPE_ENUM {
  'SELLER_PACKAGE' = 'SELLER_PACKAGE', // 商家包裹，商家发出的就是商家包裹
  'FORWARD_PACKAGE' = 'FORWARD_PACKAGE', // 转寄包裹，物鱼基地到买家的就是转寄包裹
  'RETURN_PACKAGE' = 'RETURN_PACKAGE', // 退货包裹
}
