import { IAddress } from '@/pages/order/address/hook';
import { useUserStore } from '@/store/user';
import request from '@/utils/request';
import { showError } from '@/utils/toast';
import { create } from 'zustand';

interface IUserDTO {
  id: number; // 用户ID
  sellerId: number; // 商家ID
  username: string; // 用户名
  nickname: string; // 昵称
  avatarUrl: string; // 头像URL
  isSeller: number; // 是否为卖家0不是 1是
  email: string; // 邮箱
  gender: string; // 性别男，女，不详
}

type ConsignmentStore = {
  id: number;
  spuId: number;
  spuName: string;
  businessNo: string; // 业务人员工号
  businessName: string; // 业务人员名称
  consignmentAddressId: number; // 寄售方地址ID
  wyBaseAddressId: number; // 物鱼基地收货地址ID
  loginUserDTO?: IUserDTO; // 登录用户信息

  refundAddressId: number; // 退货地址ID

  consignmentUserId: number; // 寄售方userId
  consignmentStoreId: number; // 寄售方店铺ID
  consignmentStoreName: string; // 寄售方店铺名称
  consignmentName: string; // 寄售方名称
  consignmentLogo: string; // 寄售方店铺logo

  commissionAddressId: number; // 收货地址ID
  commissionUserId: number; // 受托方userID
  commissionName: string; // 受托方名称
  commissionStoreId: number; // 受托方店铺ID
  commissionStoreName: string; // 受托方店铺名称
  commissionLogo: string; // 受托方店铺logo

  wyaseDTO?: IUserDTO; // 物鱼基地信息
  wyaseId: number; // 物鱼基地ID
  wyBaseName: string; // 物鱼基地名称

  consignmentId?: number; // 订单ID

  // 物流相关数据
  deliveryType?: string; // 发货类型
  shippingCompanyCode?: string; // 快递公司编码
  shippingCompanyName?: string; // 快递公司名称
  shippingNo: string; // 快递单号

  // 临时数据
  address?: Partial<IAddress>;
  wyBaseAddress?: Partial<IAddress>; // 物鱼基地地址
  commissionAddress?: Partial<IAddress>; // 受托方地址
};

type StoreAction = {
  createConsignmentOrder: () => Promise<{ err?: any; res?: any }>;
  loadData: () => Promise<{ err?: any; res?: any }>;
  resetState: (id?: number | string) => void;
  updateShippingInfo: () => Promise<{ err?: any; res?: any }>;
};

const initStatus: ConsignmentStore = {
  id: 0,
  spuId: 0,
  spuName: '',
  businessNo: '',
  businessName: '',
  consignmentAddressId: 0,
  wyBaseAddressId: 0,
  consignmentUserId: 0,
  consignmentStoreId: 0,
  consignmentStoreName: '',
  consignmentName: '',
  consignmentLogo: '',

  refundAddressId: 0,

  commissionAddressId: 0,
  commissionUserId: 0,
  commissionName: '',
  commissionStoreId: 0,
  commissionStoreName: '',
  commissionLogo: '',

  wyaseId: 0,
  wyBaseName: '',

  shippingCompanyCode: '',
  shippingCompanyName: '',
  shippingNo: '',

  // 临时数据
  commissionAddress: undefined,
  wyBaseAddress: undefined,
  address: undefined,
};

export const useConsignmentStore = create<ConsignmentStore & StoreAction>((set, get) => ({
  ...initStatus,

  // 创建 & 更新寄售单
  createConsignmentOrder: async () => {
    const { businessNo, refundAddressId, wyaseId, commissionStoreId } = get();
    if (!businessNo) {
      showError('请输入业务人员工号');
      return { err: true };
    }
    if (!refundAddressId) {
      showError('请选择退货地址');
      return { err: true };
    }
    if (!commissionStoreId && !wyaseId) {
      showError('至少需要选择一个受托方');
      return { err: true };
    }

    const body: any = {
      spuId: get().spuId,
      spuName: get().spuName,
      businessNo: get().businessNo,
      businessName: get().businessName,
      refundAddressId: get().refundAddressId,
      consignmentStoreId: useUserStore.getState().sellerId,
    };
    if (commissionStoreId) {
      body.commissionStoreId = commissionStoreId;
      body.commissionStoreName = get().commissionStoreName;
      body.commissionName = get().commissionName;
    }
    if (wyaseId) {
      body.wyaseId = wyaseId;
      body.wyBaseName = get().wyBaseName;
    }

    const { err, res } = await request.post<{ id: number }>(
      'trade-service/v1/consignmentOrder/submit',
      body,
    );
    if (!err && res) {
      set({ id: res.id });
    }

    return { err, res };
  },

  // 更新物流信息
  updateShippingInfo: async () => {
    const { id, shippingCompanyCode, shippingNo, deliveryType } = get();
    if (!['EXPRESS', 'SELFPICKUP'].includes(deliveryType as string)) {
      showError('请选择发货方式');
      return { err: true };
    }

    if (deliveryType === 'EXPRESS' && (!id || !shippingCompanyCode || !shippingNo)) {
      showError('请输入快递公司和快递单号');
      return { err: true };
    }

    const body = {
      consignmentOrderId: id,
      shippingCompanyCode,
      shippingNo,
      deliveryType,
      shippingCompanyName: get().shippingCompanyName,
    };

    const { err, res } = await request.post<any>(
      'trade-service/v1/consignmentOrder/editshipInfo',
      body,
    );
    if (!err) {
      console.log('🚀 ~ updateShippingInfo: ~ res:', res);
    }
    return { err, res };
  },

  resetState: (id?: number | string) => {
    if (id) {
      if (Number(id) === get().id) {
        set(initStatus);
      }
    } else {
      set(initStatus);
    }
  },

  loadData: async () => {
    const { err, res } = await request.post<any>(
      'trade-service/v1/consignmentOrder/getInforBySpuId?spuId=' + get().spuId,
    );
    if (!err && res) {
      console.log('🚀 ~ loadData: ~ res:', res);
      const {
        id,
        businessName,
        businessNo,
        commissionStoreId,
        commissionStoreName,
        consignmentId,
        consignmentStoreId,
        consignmentStoreName,
        wyBaseId,
        wyBaseName,
        commissionName,

        // 退货地址
        refundAddressId,
        refundShippingName,
        refundShippingPhone,

        refundProvince,
        refundCity,
        refundDistrict,
        refundAddress,

        wyBaseShippingAddress,
        wyBaseShippingName,
        wyBaseShippingPhone,

        commissionProvince,
        commissionCity,
        commissionDistrict,
        commissionAddress,
        commissionShippingName,
        commissionShippingPhone,
      } = res;

      // 查询物流信息
      // const infoRes = await request.post<any>('trade-service/v1/consignmentOrder/shipping/detail', {

      // });

      const body: Partial<ConsignmentStore> = {
        id,
        businessName,
        businessNo,
        commissionStoreId,
        commissionStoreName,
        consignmentId,
        commissionName,
        refundAddressId,

        consignmentStoreId,
        consignmentStoreName,
        wyaseId: wyBaseId,
        wyBaseName: wyBaseName,

        address: {
          id: refundAddressId,
          name: refundShippingName,
          phoneNumber: refundShippingPhone,
          userAddress: `${refundProvince}${refundCity}${refundDistrict}${refundAddress}`,
        },
      };
      if (wyBaseId) {
        // 物鱼基地地址信息
        body.wyBaseAddress = {
          userAddress: wyBaseShippingAddress,
          name: wyBaseShippingName,
          phoneNumber: wyBaseShippingPhone,
        };
      }
      if (commissionStoreId) {
        // 受托方地址信息
        body.commissionAddress = {
          userAddress: `${commissionProvince}${commissionCity}${commissionDistrict}${commissionAddress}`,
          name: commissionShippingName,
          phoneNumber: commissionShippingPhone,
        };
      }

      set(body);
    }
    return { err, res };
  },
}));
