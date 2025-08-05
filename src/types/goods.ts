export interface IShopInfo {
  storeId: number; // 店铺ID
  storeName: string; // 店铺名称
  storeLogo: string; // 店铺Logo
  saleQuantity: number; // 销售数量
  userId: string; // 店铺userId
  registerTime: number; // 注册时长
  positiveReviewRate: number; // 好评率
  averageResponseTime: number; // 平均响应时间
  shippingSpeed: number; // 发货速度
  wyStrictFlag?: 'Y' | 'N'; // 是否是物鱼严选店铺
}

export interface ICategoryParams {
  groupType: number; // 参数类型: 1-类目参数, 2-入库参数
  confParamId: number; // 商品属性id
  paramValue: string[]; // 参数值（数组）

  // 下面的是用到的
  required: number; // 是否必填 0 非必填 1 必填
  selectType: number; // 填写方式: 1-单选, 2-多选, 3-文本
  paramName: string; // 参数名称
  paramCode: string; // 参数编码
  paramDict?: string[]; // 选择框类型的参数的枚举列表（数组）
}
