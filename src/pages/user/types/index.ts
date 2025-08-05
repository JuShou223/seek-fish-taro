/*
 * @Author: bruce
 * @Date: 2024-08-24 16:39:21
 * @FilePath: /seek-fish-taro/src/pages/user/types/index.ts
 * @Description:
 */
export enum SettingsTypeEnum {
  PAY_MENT = 1, // 支付设置
  WITHDRAW = 2, // 提现设置
}

export enum CARDTYPENUM {
  public = 0, // 对公
  pravite = 1, // 对私
}

// 结算类型
export enum SETTLE_TYPE {
  split = 'split', // 售卖订单
  commission = 'commission', // 受托结算
  consignment = 'consignment', // 寄售结算
}

// 银行卡
export interface ICardInfo {
  attachment: string;
  bankName: string;
  bindWithdrawStatus: number;
  cardNo: string;
  cardType: number;
  createTime: string;
  deleteFlag: number;
  id: string;
  isDefaultWithdraw: string;
  mobile: string;
  thirdId: string;
  thirdName: string;
  updateTime: string;
  userId: string;
  logoUrl: string;
}

export interface IWalletInfo {
  createTime: string;
  depoBalance: number;
  depoFreezeBalance: number;
  id: number;
  payThirdUserId: number;
  status: string;
  successTime: string;
  thirdAccountId: string;
  updateTime: string;
  userId: number;
  version: number;
  virtualNo: string;
}

export interface IBankListItem {
  bankCode: string;
  bankName: string;
  branchBanks: null;
  branchCode: string;
  branchName: string;
  logoUrl: string;
  id: null;
}

export interface IAddCardInfoParams {
  logoUrl: string;
  userId: number;
  cardName: string;
  certNo: string;
  cardNo: string;
  provId: string;
  areaId: string;
  bankName: string;
  bankCode: string;
  branchCode: string;
  cardType: string;
  certValidityType?: string;
  certBeginDate?: string;
  certEndDate?: string;
}

export interface IPaymentCardInfo {
  id: number; // 主键
  accName: string; // 账户名
  cardNo: string; // 卡号
  bankCode: string; // 银行编号
  bankName: string; // 银行名称
  bankBranchCode: string; // 支行编号
  bankBranchName: string; // 支行名称
  province: string; // 省份
  area: string; // 地区
  channelId: string; // 绑卡渠道
  cardType: 'E' | 'P'; // 卡类型对公:E, 对私:P
  logoUrl: string;
}
