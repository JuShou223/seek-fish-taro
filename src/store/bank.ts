import { create } from 'zustand';

export interface IBankInfo {
  // 银行卡
  cardType: number; // 0 对公 1 对私
  bankName: string; // 银行名称
  accName: string; // 账户名
  cardNo: string; // 卡号
  bankCode: string; // 银行编号
  bankBranchName: string; // 支行名称
  bankBranchCode: string; // 支行code
  logoUrl: string; // 银行logo
  province: string; // 所在地区 - 省
  area: string; // 所在地区 - 市
  bankCardImage: string; // 银行卡照片OCR识别用
  // 身份证
  certNo: string;
  certNoType: string;
  certValidityType: number; // 1 长期有效
  certBeginDate: string;
  certEndDate: string;
  certFrontImage: string;
  certBackImage: string;
}

interface IBankInfoState {
  info: IBankInfo;
  setValue: (key: keyof IBankInfo, value: string | number | boolean) => void;
  setAllValue: (value: IBankInfo) => void;
  clearAll: () => void;
}

const initInfo = {
  // 银行卡
  cardType: 1, // 0 对公 1 对私
  bankName: '请选择', // 银行名称
  accName: '', // 账户名
  cardNo: '', // 卡号
  bankCode: '', // 银行编号
  bankBranchName: '请选择', // 支行名称
  bankBranchCode: '', // 支行名称
  logoUrl: '', // 银行logo
  province: '', // 所在地区 - 省
  area: '', // 所在地区 - 市
  bankCardImage: '', // 银行卡照片OCR识别用
  // 身份证
  certNo: '',
  certNoType: '身份证',
  certValidityType: 0, // 1 长期有效
  certBeginDate: '',
  certEndDate: '',
  certFrontImage: '',
  certBackImage: '',
};

export const useBankInfoStore = create<IBankInfoState>((set, get) => ({
  info: initInfo,

  setValue: (key: keyof IBankInfo, value: string | number | boolean) => {
    set(state => ({
      info: {
        ...state.info,
        [key]: value,
      },
    }));
  },

  clearAll: () => {
    set(state => ({
      info: {
        ...state.info,
        ...JSON.parse(JSON.stringify(initInfo)),
      },
    }));
  },

  setAllValue: (value: IBankInfo) => {
    set(state => ({
      info: {
        ...state.info,
        ...value,
      },
    }));
  },
}));
