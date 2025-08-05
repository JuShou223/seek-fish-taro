//  // 待发货、在途、寄售中、已完成、已取消
//  WAIT_SHIP("WAIT_SHIP", "待发货"),
//  WAIT_RECEIVE("WAIT_RECEIVE", "在途"),
//  COMPLETED("COMPLETED", "寄售中"),
//  CANCELED("CANCELED", "已取消"),
//  FINISH("FINISH", "已完成");
export enum ConsignmentGoodsStatus {
  WAIT_SHIP = 'WAIT_SHIP',
  WAIT_RECEIVE = 'WAIT_RECEIVE',
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
  FINISH = 'FINISH',
}

export const ConsignmentGoodsStatusMap = {
  WAIT_SHIP: '未寄售',
  WAIT_RECEIVE: '在途',
  COMPLETED: '寄售中',
  CANCELED: '已完成',
  FINISH: '已完成',
};
