/*
 * @Author: bruce
 * @Date: 2024-11-12 22:52:53
 * @FilePath: /seek-fish-taro/src/pages/im/types/index.ts
 * @Description:
 */
export interface IStoreInfo {
  id: number;
  sandTToAccountTimeliness: number;
  storeLogo: string;
  storeName: string;
  userId: number;
  phoneNumber: string;
  contactPhone?: string;
}

// 举报参数
export interface IReportInfo {
  reporterUserId: number; // 举报人用户ID
  reporterShopName: string;
  reportedUserId: number; // 被举报人用户ID
  reportedShopName: string;
}
