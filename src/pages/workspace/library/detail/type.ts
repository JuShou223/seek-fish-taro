export interface SpuImage {
  url: string;
}

export interface GoodsDetail {
  type: number;
  value: string;
}

export interface ShipNode {
  context: string; // 物流信息
  status: string; // 物流状态
  time: string; // 时间
}

export interface ShipData {
  packageTypeDesc: string; // 包裹类型
  stateName: string; // 包裹状态
  nodeList: ShipNode[]; // 包裹物流信息列表
}

export interface InfoData {
  spuId: number; // spu id
  goodsName: string; // 商品标题
  spuImages: SpuImage[]; // 商品图合集
  categoryName: string; // 商品分类
  brandName: string; // 商品品牌
  goodsDetails: GoodsDetail[]; // 商品细节
  barCode: string; // 条形码
  specName: string[]; // 商品规格名
  specPoolList: any[]; // 商品详细规格名（二维数组）
  commissionStoreName: string; // 受托方
  wyBaseName: string; // 管理方
  businessNo: string; // 业务人员
  businessName: string; // 人员姓名
  shipList: ShipData[]; // 包裹信息列表
  orderId: number; // 订单号
  params: any[]; // 参数
  consignmentLowAmount: number; // 寄售最低价
  consignmentHigAmount: number; // 寄售最高价
  lowPubPrice: number; // 最低公价
  highPubPrice: number; // 最高公价
  consignmentNo: string; // 寄售码
  unSettleNum: number; // 待发货数量
  consignmentState: string; // 商品状态
  consignmentStateDesc: string; // 商品状态名
  waitdeliveNum: string; // 待发货数量
  passagenum: string; // 在途数量
  consigningnum: string; // 寄售中数量
  settlednum: string; // 已结算数量
  cancelnum: string; // 已取消数量
  attachment: string; // 规格
}

export const INFO_DATA_DEFAULT: InfoData = {
  spuId: 0, // spu id
  goodsName: '', // 商品标题
  spuImages: [], // 商品图合集
  categoryName: '', // 商品分类
  brandName: '', // 商品品牌
  goodsDetails: [], // 商品细节
  barCode: '', // 条形码
  specName: [], // 商品规格名
  specPoolList: [], // 商品详细规格名（二维数组）
  commissionStoreName: '', // 受托方
  wyBaseName: '', // 管理方
  businessNo: '', // 业务人员
  businessName: '', // 人员姓名
  shipList: [], // 包裹信息列表
  orderId: 0, // 订单号
  params: [], // 参数
  consignmentLowAmount: 0, // 寄售最低价
  consignmentHigAmount: 0, // 寄售最高价
  lowPubPrice: 0, // 最低公价
  highPubPrice: 0, // 最高公价
  consignmentNo: '', // 寄售码
  unSettleNum: 0, // 待发货数量
  consignmentState: '', // 商品状态
  consignmentStateDesc: '', // 商品状态名
  waitdeliveNum: '0', // 待发货数量
  passagenum: '0', // 在途数量
  consigningnum: '0', // 寄售中数量
  settlednum: '0', // 已结算数量
  cancelnum: '0', // 已取消数量
  attachment: '', // 规格
};
