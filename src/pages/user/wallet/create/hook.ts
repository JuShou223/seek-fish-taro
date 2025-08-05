import { useUserStore } from '@/store';
import { useAccountStore } from '@/store/account';
import request from '@/utils/request';
import { navigateBack } from '@/utils/router';
import { showError, showSuccess } from '@/utils/toast';
import Taro from '@tarojs/taro';
import { useMemo, useRef, useState } from 'react';

export interface IOpenUserAccountReq {
  userId?: number; // 用户ID（可选）
  regName: string; // 企业用户名称，长度128，必填（可选）
  licenseCode: string; // 营业执照编号（可选）
  licenseValidityType: string; // 证照有效期类型，长度1，1:长期有效 0:非长期有效（可选）
  licenseBeginDate: string; // 证照有效期起始日期（可选）
  licenseEndDate?: string; // 证照有效期结束日期，长期有效为空（可选）
  licenseImage?: string; // 营业执照图片（可选）
  regProvId?: string; // 注册地址省（可选）
  regAreaId?: string; // 注册地址区域（可选）
  regDistrictId?: string; // 注册地址区（可选）
  regDetail: string; // 注册地址详细信息（可选）
  addressStr?: string;
  legalName: string; // 法人姓名（可选）
  // legalCertType?: string; // 法人证件类型（可选）
  legalCertNo: string; // 法人证件号码（可选）
  legalCertValidityType?: string; // 法人证件有效期类型（可选）
  legalCertBeginDate?: string; // 法人证件有效期开始日期（可选）
  legalCertEndDate?: string;
  contactName: string; // 联系人姓名（可选）
  contactMobile: string; // 联系人手机号（可选）
  name: string; // 个人姓名（可选）
  // certType?: string; // 个人证件类型（可选）
  certNo: string; // 个人证件号码（可选）
  certValidityType?: string; // 个人证件有效期类型（可选）
  certBeginDate?: string; // 个人证件有效期开始日期（格式：yyyyMMdd，可选）
  certEndDate?: string; // 个人证件有效期结束日期（格式：yyyyMMdd，可选）
  mobileNo: string; // 手机号（可选）
  registerType: number; // 注册类型，0: 企业，1: 个人（可选）
}

export const useOpenAccountHook = () => {
  const loading = useRef(false);
  const [info, setInfo] = useState<IOpenUserAccountReq>({
    regName: '',
    licenseCode: '',
    licenseBeginDate: '',
    licenseEndDate: '',
    licenseValidityType: '0',
    legalName: '',
    legalCertNo: '',
    contactName: '',
    contactMobile: '',
    mobileNo: '',
    name: '',
    certNo: '',
    certValidityType: '0',
    registerType: 0,
    legalCertValidityType: '0',
    legalCertEndDate: '',
    regDetail: '',
  });

  const buttonDisabled = useMemo(() => {
    if (info.registerType === 0) {
      // 企业
      if (!info.regName) {
        return true;
      }
    } else {
      // 个人
      if (!info.name) {
        return true;
      }
    }
    return false;
  }, [info]);

  const check = () => {
    const {
      regName,
      licenseCode,
      registerType,
      licenseBeginDate,
      licenseValidityType,
      licenseEndDate,
      regProvId,
      legalName,
      // legalCertType,
      legalCertNo,
      legalCertBeginDate,
      legalCertValidityType,
      legalCertEndDate,
      contactName,
      contactMobile,
      name,
      // certType,
      certNo,
      certBeginDate,
      certValidityType,
      certEndDate,
      mobileNo,
      regDetail,
    } = info;
    if (registerType === 0) {
      if (!regName) {
        showError('请输入企业名称');
        return false;
      }
      if (regName.length > 64) {
        showError('企业名称不能超过64个字符');
        return false;
      }
      if (!licenseCode) {
        showError('请输入统一社会信用代码');
        return false;
      }
      if (licenseCode.length !== 18) {
        showError('统一社会信用代码长度为18位');
        return false;
      }
      if (!/^[a-zA-Z0-9]{18}$/.test(licenseCode)) {
        showError('请输入正确的统一社会信用代码');
        return false;
      }
      if (!licenseBeginDate) {
        showError('请选择营业执照有效期');
        return false;
      }
      if (licenseValidityType === '0') {
        if (!licenseEndDate) {
          showError('请选择营业执照有效期');
          return false;
        }
      }
      if (!regProvId) {
        showError('请选择公司注册地');
        return false;
      }
      if (!regDetail) {
        showError('请输入详细地址');
        return false;
      }
      if (!legalName) {
        showError('请输入法人姓名');
        return false;
      }
      // if (!legalCertType) {
      //   showError('请选择法人证件类型');
      //   return false;
      // }
      if (!legalCertNo) {
        showError('请输入法人证件号码');
        return false;
      }
      if (!legalCertBeginDate) {
        showError('请选择法人证件有效期');
        return false;
      }
      if (legalCertValidityType === '0') {
        if (!legalCertEndDate) {
          showError('请选择法人证件有效期');
          return false;
        }
      }
      if (!contactName) {
        showError('请输入联系人姓名');
        return false;
      }
      if (!contactMobile) {
        showError('请输入联系人手机号');
        return false;
      }
    } else if (registerType === 1) {
      // 个人用户
      if (!name) {
        showError('请输入姓名');
        return false;
      }
      // if (!certType) {
      //   showError('请选择证件类型');
      //   return false;
      // }
      if (!certNo) {
        showError('请输入证件号码');
        return false;
      }
      if (!certBeginDate) {
        showError('请选择证件有效期');
        return false;
      }
      if (certValidityType === '0') {
        if (!certEndDate) {
          showError('请选择证件有效期');
          return false;
        }
      }
      if (!mobileNo) {
        showError('请输入手机号');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    // 校验
    if (!check()) {
      return;
    }

    if (loading.current) {
      return;
    }
    Taro.showLoading();
    loading.current = true;
    const body = {
      ...info,
      userId: useUserStore.getState().userid,
    };
    if (info.licenseValidityType === '1') {
      body.licenseEndDate = '';
    }
    if (info.legalCertValidityType === '1') {
      body.legalCertEndDate = '';
    }

    if (info.certValidityType === '1') {
      body.certEndDate = '';
    }

    const { err, res } = await request.post('member-service/acount/openThirdAccount', body);
    console.log('🚀 ~ handleSubmit ~ res:', res);
    loading.current = false;
    Taro.hideLoading();
    if (!err) {
      showSuccess('开通成功');
      setTimeout(() => {
        // 刷新accountStore
        useAccountStore.getState().loadAccountInfo();
        navigateBack();
      }, 300);
    }
  };

  return { info, setInfo, buttonDisabled, handleSubmit };
};
