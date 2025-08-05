import { create } from 'zustand';

export interface IOpenUserAccountReq {
  userId?: number; // 用户ID（可选）
  regName: string; // 企业用户名称，长度128，必填（可选）
  licenseCode: string; // 营业执照编号（可选）
  licenseValidityType: string | null; // 证照有效期类型，长度1，1:长期有效 0:非长期有效（可选）
  licenseBeginDate: string; // 证照有效期起始日期（可选）
  licenseEndDate?: string; // 证照有效期结束日期，长期有效为空（可选）
  licenseImage?: string; // 营业执照图片（可选）
  regProvId?: string; // 注册地址省（可选）
  regAreaId?: string; // 注册地址区域（可选）
  regDistrictId?: string; // 注册地址区（可选）
  addressStr: string;
  regDetail: string; // 注册地址详细信息（可选）
  legalName: string; // 法人姓名（可选）
  // legalCertType?: string; // 法人证件类型（可选）服务自己处理
  legalCertNo: string; // 法人证件号码（可选）
  legalCertValidityType?: string | null; // 法人证件有效期类型（可选）
  legalCertBeginDate?: string; // 法人证件有效期开始日期（可选）
  legalCertEndDate?: string;
  legalFrontImage?: string; // 法人证件正面照（可选）
  legalBackImage?: string; // 法人证件反面照（可选）
  contactName: string; // 联系人姓名（可选）
  contactMobile: string; // 联系人手机号（可选）
  name: string; // 个人姓名（可选）
  // certType?: string; // 个人证件类型（可选）
  certNo: string; // 个人证件号码（可选）
  certValidityType?: string; // 个人证件有效期类型（可选）
  certBeginDate?: string; // 个人证件有效期开始日期（格式：yyyyMMdd，可选）
  certEndDate?: string; // 个人证件有效期结束日期（格式：yyyyMMdd，可选）
  certFrontImage?: string; // 法人证件正面照（可选）
  certBackImage?: string; // 法人证件反面照（可选）
  mobileNo: string; // 手机号（可选）
  registerType: number; // 注册类型，0: 企业，1: 个人（可选）
}

interface ICreateWalletState {
  info: IOpenUserAccountReq;
  setValue: (key: keyof IOpenUserAccountReq, value: string | number) => void;
  resetForm: () => void;
}

export const useCreateWalletStore = create<ICreateWalletState>((set, get) => ({
  info: {
    regName: '',
    licenseCode: '',
    licenseValidityType: '0',
    licenseBeginDate: '',
    licenseImage: '',
    regProvId: '',
    regAreaId: '',
    regDistrictId: '',
    regDetail: '',
    addressStr: '',
    legalName: '',
    // legalCertType: '',
    legalCertNo: '',
    legalCertValidityType: '0',
    legalCertBeginDate: '',
    legalFrontImage: '',
    legalBackImage: '',
    contactName: '',
    contactMobile: '',
    name: '',
    // certType: '',
    certNo: '',
    certValidityType: '0',
    certBeginDate: '',
    certEndDate: '',
    certFrontImage: '',
    certBackImage: '',
    mobileNo: '',
    registerType: 0,
  },

  setValue: (key: keyof IOpenUserAccountReq, value: string) => {
    set(state => ({
      info: {
        ...state.info,
        [key]: value,
      },
    }));
  },

  resetForm: () => {
    set(state => ({
      info: {
        regName: '',
        licenseCode: '',
        licenseValidityType: '0',
        licenseBeginDate: '',
        licenseImage: '',
        regProvId: '',
        regAreaId: '',
        regDistrictId: '',
        regDetail: '',
        addressStr: '',
        legalName: '',
        // legalCertType: '',
        legalCertNo: '',
        legalCertValidityType: '0',
        legalCertBeginDate: '',
        legalFrontImage: '',
        legalBackImage: '',
        contactName: '',
        contactMobile: '',
        name: '',
        // certType: '',
        certNo: '',
        certValidityType: '0',
        certBeginDate: '',
        certEndDate: '',
        certFrontImage: '',
        certBackImage: '',
        mobileNo: '',
        registerType: 0,
      },
    }));
  },
}));
