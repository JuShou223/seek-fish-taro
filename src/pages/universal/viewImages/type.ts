export interface ShipNodeContent {
  label: string; // 内容
  type: string; // 类别
}

export interface ShipNode {
  contextList: ShipNodeContent[]; // 解析后的内容
  context: string; // 物流信息
  status: string; // 物流状态
  time: string; // 时间
}

export interface ShipData {
  shippingCompanyName: string; // 快递公司名
  shippingNo: string; // 快递单号
  nodeList: ShipNode[]; // 包裹物流信息列表
}
