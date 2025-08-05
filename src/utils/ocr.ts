import request from '@/utils/request';

interface IOcrLicense {
  creditCode: string; // 统一社会信用代码
  companyName: string; // 公司名称
  validPeriod: string; // 营业期限
  validFromDate: string; // 营业执照的有效起始日期
  validToDate: string; // 营业执照的有效截止日期
}

interface IOcrIdCard {
  back: {
    issueAuthority: string;
    validPeriod: string;
  };
  face: {
    name: string;
    sex: string;
    ethnicity: string;
    idNumber: string;
  };
}

interface IOcrBankCard {
  bankName: string;
  cardNumber: string;
  validToDate: string;
  cardType: string;
}

export const getOcrLicense = async (url: string) => {
  const { err, res } = await request.get<IOcrLicense>(
    'io-service/app/ocr/businessLicense?url=' + encodeURIComponent(url),
    {},
  );
  return { err, res };
};

export const getOcrIdCard = async (url: string, side: 0 | 1) => {
  const { err, res } = await request.get<IOcrIdCard>(
    'io-service/app/ocr/idCard?url=' + encodeURIComponent(url) + '&side=' + side,
    {},
    { processError: false },
  );
  return { err, res };
};

export const getOcrBankCard = async (url: string) => {
  const { err, res } = await request.get<IOcrBankCard>(
    'io-service/app/ocr/bankCard?url=' + encodeURIComponent(url),
    {},
    { processError: false },
  );
  return { err, res };
};
