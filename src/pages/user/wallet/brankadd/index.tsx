/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/wallet/brankadd/index.tsx
 * @Description: 支付设置 || 提现设置
 */
import { View, Text, ScrollView, Image, Input, InputProps } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import SFLayout from '@/layouts';
import { SettingsTypeEnum } from '@/pages/user/types';
import { navigateBack, navigateTo } from '@/utils/router';
import SFAddressPicker from '@/components/SFAddressPicker';
import SFDatePicker from '@/components/SFDatePicker';
import type { IAddressItem } from '@/components/SFAddressPicker/types/index';
import request from '@/utils/request';
import { useUserStore } from '@/store';
import { emit } from '@/libs/eventBus';
import BrankListPopup from '@/components/SFBrankListPopup';
import CardTypeListPopup from '@/components/SFCardTypeListPopup';
import { useValidHook } from '@/hooks/useValidHook';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { andoridBottomHeight } from '@/pages/user/utils/constant';
import SFTabAction from '@/components/SFTabAction';
import SFKeyValue from '@/components/SFKeyValue';
import { isAndroid, isRN } from '@/utils/platform';
import { IBankInfo, useBankInfoStore } from '@/store/bank';
import { useAccountStore } from '@/store/account';
import InputItem from '../../components/InputItem';
import SelectItem from '../../components/SelectItem';
import CheckBoxItem from '../../components/CheckboxItem';
import BottomButton from '../../components/BottomButton';
import type { IBankListItem, IAddCardInfoParams } from '../../types/index';
import ScrollableOptionPanel from '../create/components/ScrollableOptionPanel';

interface INewAddCardInfoParams extends IAddCardInfoParams {
  addressLocalVal: number[]; // 地址选择索引
  certBeginDateInfo?: {
    value: number[];
  };
  certEndDateInfo?: {
    value: number[];
  };
  certNoType?: string;
  branchName?: string;
}

const defPrivateBankInfo = {
  bankName: '请选择',
  cardName: '',
  cardNo: '',
};

// 提现私人银行
const defPrivateBankInfoWithDraw = {
  cardName: '',
  cardNo: '',
  certNoType: '请选择',
  certNo: '',
  certValidityType: false,
  certBeginDate: null,
  certEndDate: null,
};

// 对公
const defPublicBankInfo = {
  ...defPrivateBankInfo,
  branchName: '请选择',
};

const tabList = ['对公', '对私'];

export default function BrankAdd() {
  const bankInfoStore = useBankInfoStore();
  const [active, setActive] = useState(0);
  // const [bankInfo, setbankInfo] = useState<any>(null);
  const [addressName, setAddressName] = useState('请选择');
  const [addressLocalVal, setAddressLocalVal] = useState([]);
  const [dateVal, setDateVal] = useState<any>({
    certBeginDateInfo: {
      value: [],
    },
    certEndDateInfo: {
      value: [],
    },
  });
  const [bankPopupShow, setBankPopupShow] = useState<boolean>(false);
  const [cardTypePopupShow, setCardTypePopupShow] = useState<boolean>(false);
  const [addressPopupShow, setAddressPopupShow] = useState<boolean>(false);
  const [datePopupShow, setDatePickerShow] = useState<boolean>(false);
  const [optionPopupShow, setOptionPopupShow] = useState<boolean>(false);
  const formKey = useRef('');
  const bankType = useRef('bank');
  const accountInfo = useAccountStore(state => state.accountInfo);

  const [title, setTitle] = useState('支付设置');
  const params = useRouter().params;
  const userStore = useUserStore();

  const { validateAndFormatName, validateBankCardNumber, validateIdCard } = useValidHook();
  const { containerHeight } = useScrollViewHook();

  // 支付页
  const isPaySettingsPage = useMemo(() => {
    return Number(params.settingPageType) === SettingsTypeEnum.PAY_MENT;
  }, [params]);

  // 私人钱包
  const isPublicWallet = useMemo(() => {
    if (isPaySettingsPage) return true;
    const isPublic = Number(accountInfo?.type) === 0;
    return isPublic;
  }, [accountInfo, isPaySettingsPage]);

  useEffect(() => {
    confirmCardType('', isPublicWallet ? 0 : 1);
  }, [isPublicWallet]);

  Taro.useUnload(() => {
    bankInfoStore.clearAll();
  });

  const scrollViewHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() || 0;
    const contentHeight = px2pix(56 + 12 + 20, 1) + bottomHeight;
    const iosHeight = containerHeight - contentHeight;
    return iosHeight;
  }, [containerHeight]);

  // 更新store值
  const changeVal = (value: string | number | IBankInfo, key?: keyof IBankInfo) => {
    if (key) {
      bankInfoStore.setValue(key, value as string | number);
    } else {
      bankInfoStore.setAllValue(value as IBankInfo);
    }
  };
  // const isAllValuesNotEmpty = (obj: INewAddCardInfoParams) => {
  //   if (!obj) return false;
  //   const newObj = JSON.parse(JSON.stringify(obj));
  //   if (newObj.certValidityType) {
  //     delete newObj.certBeginDate;
  //     delete newObj.certEndDate;
  //   } else {
  //     delete newObj.certValidityType;
  //   }
  //   return Object.values(newObj).every(value => value && value !== '请选择');
  // };

  // const handleChangeTab = (val: number) => {
  //   let def: any = {};
  //   if (val === 0 && isPaySettingsPage) {
  //     def = defPrivateBankInfo;
  //   } else if (val === 1 && isPaySettingsPage) {
  //     def = defPublicBankInfo;
  //   } else if (val === 0 && !isPaySettingsPage) {
  //     def = defPrivateBankInfoWithDraw;
  //   } else if (val === 1 && !isPaySettingsPage) {
  //     def = defPublicBankInfo;
  //   }
  //   setActive(val);
  //   setbankInfo(def);
  //   setAddressName('请选择');
  // };

  const replaceStr = str => {
    return str.replace('市辖区', '');
  };

  const disabled = useMemo(() => {
    const {
      cardType,
      bankName,
      accName,
      cardNo,
      bankCode,
      bankBranchCode,
      province,
      area,
      certNo,
      certValidityType,
      certBeginDate,
      certEndDate,
    } = bankInfoStore.info;
    console.log('disabled bankInfo::', bankInfoStore.info);

    if (!cardType) {
      // 对公校验
      return (
        !bankName ||
        bankName === '请选择' ||
        !accName ||
        !province ||
        !area ||
        !bankBranchCode ||
        !cardNo
      );
    } else {
      if (isPaySettingsPage) {
        // 支付-对私校验
        return !bankName || !accName || bankName === '请选择' || !cardNo;
      } else {
        // 提现-对私校验
        const _finishCert = certValidityType
          ? certNo && certBeginDate
          : certNo && certBeginDate && certEndDate;
        return (
          !accName ||
          !province ||
          !area ||
          !cardNo ||
          !bankName ||
          bankName === '请选择' ||
          !_finishCert
        );
      }
    }
    return true;
  }, [bankInfoStore.info, active]);

  // const handleConfim = (key: string, value: unknown) => {
  //   const newBankInfo: any = JSON.parse(JSON.stringify(bankInfo));
  //   newBankInfo[key] = value;
  //   console.log('handleConfim123 key value', key, value, newBankInfo);
  //   setbankInfo(newBankInfo);
  // };

  const handleBankConfirm = (val: IBankListItem) => {
    console.log('handleBankConfirm', val);
    if (bankType.current === 'bank') {
      bankInfoStore.setValue('bankCode', val.bankCode);
      bankInfoStore.setValue('bankName', val.bankName);
    } else {
      bankInfoStore.setValue('bankBranchCode', val.branchCode);
      bankInfoStore.setValue('bankBranchName', val.branchName);
    }
    if (val.logoUrl) bankInfoStore.setValue('logoUrl', val.logoUrl);
    setBankPopupShow(false);
  };

  // const handleCardValidConfirm = (val: boolean) => {
  //   const newBankInfo: any = {
  //     ...bankInfo,
  //     certValidityType: Boolean(val),
  //   };
  //   setbankInfo(newBankInfo);
  // };

  // const handleConfrimCertType = val => {
  //   handleConfim('certNoType', val.label);
  //   setCardTypePopupShow(false);
  // };

  const handleConfimAddress = value => {
    const [provinceInfo, cityInfo, districtInfo] = value.value;
    setAddressLocalVal(value.localVal);
    changeVal({
      province: provinceInfo.addressCode,
      area: cityInfo.addressCode,
    } as IBankInfo);
    // const addressNameStr = replaceStr(`${provinceInfo.name} ${cityInfo.name} ${districtInfo.name}`);
    const addressNameStr = replaceStr(`${provinceInfo.name} ${cityInfo.name}`);
    setAddressName(addressNameStr);
  };

  // const handleConfimData = value => {
  //   const dateObj = {};
  //   dateObj[formKey.current] = value.value;
  //   dateObj[`${formKey.current}Info`] = value.localVal;
  //   const newBankInfo: any = {
  //     ...bankInfo,
  //     ...dateObj,
  //   };
  //   setbankInfo(newBankInfo);
  // };

  const confirmCardType = (v: string, index: number) => {
    changeVal(index, 'cardType');
    setOptionPopupShow(false);
  };

  // const toggleDatePickerShow = (key: string) => {
  //   formKey.current = key;
  //   setDatePickerShow(Boolean(key));
  // };

  const toggleBankPopupShow = (key: string) => {
    formKey.current = key;
    bankType.current = key;
    setBankPopupShow(Boolean(key));
  };

  const jumpOcrPage = (path: string) => {
    const url =
      (path === 'perfectbank'
        ? '/pages/user/wallet/brankadd/perfectbank/index'
        : '/pages/user/wallet/brankadd/perfectcert/index') +
      '?settingPageType=' +
      params.settingPageType;
    navigateTo({
      url: url,
    });
  };

  useEffect(() => {
    if (isPaySettingsPage) {
      setTitle('支付设置');
    } else {
      setTitle('提现设置');
    }
    // todo 判断账号类型，默认对公，个人账户时只能选择对私
    useAccountStore.getState().loadAccountInfo();
  }, [isPaySettingsPage]);

  // 支付设置-对私银行
  const renderPrivateBank = () => {
    return (
      <View className="box-border w-full px-8 bg-white">
        <SelectItem
          label="银行名称"
          leftImage={bankInfoStore.info.logoUrl}
          value={bankInfoStore.info.bankName}
          select={() => toggleBankPopupShow('bank')}
        />
        <InputItem
          key="账户名称"
          label="账户名称"
          value={bankInfoStore.info.accName}
          placeholder="请输入"
          onBlur={val => changeVal(val, 'accName')}
        />
        {/* <InputItem
          key="银行卡号"
          label="银行卡号"
          inputType="number"
          value={info?.cardNo}
          placeholder="请输入"
          onBlur={val => handleConfim('cardNo', val)}
        /> */}
      </View>
    );
  };

  // 提现设置-对私银行
  const renderPrivateBankWithDraw = () => {
    return (
      <>
        <View className="box-border w-full px-8 bg-white">
          <SelectItem
            label="银行名称"
            leftImage={bankInfoStore.info.logoUrl}
            value={bankInfoStore.info.bankName}
            select={() => toggleBankPopupShow('bank')}
          />
          <InputItem
            key="账户名称"
            label="账户名称"
            value={bankInfoStore.info.accName}
            placeholder="请输入"
            onBlur={val => changeVal(val, 'accName')}
          />
          {/* <InputItem
            key="银行卡号"
            label="银行卡号"
            inputType="number"
            value={info?.cardNo}
            placeholder="请输入"
            onBlur={val => handleConfim('cardNo', val)}
          /> */}
          <SelectItem
            label="银行所在地区"
            value={addressName}
            select={() => setAddressPopupShow(true)}
          />
        </View>
        {/* <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
          <SelectItem
            label="证件类型"
            value={info?.certNoType || ''}
            select={() => setCardTypePopupShow(true)}
          />
          <InputItem
            inputType="text"
            label="证件号码"
            value={info?.certNo}
            placeholder="请输入"
            onBlur={val => handleConfim('certNo', val)}
          />
          <CheckBoxItem label="证件有效期" checkLabel="长期有效" confirm={handleCardValidConfirm} />
          <SelectItem
            label="开始时间"
            value={info.certBeginDate || '请选择'}
            select={() => toggleDatePickerShow('certBeginDate')}
          />
          {!bankInfo.certValidityType && (
            <SelectItem
              label="结束时间"
              value={info.certEndDate || '请选择'}
              select={() => toggleDatePickerShow('certEndDate')}
            />
          )}
        </View> */}
      </>
    );
  };

  // 对公银行
  const renderPublicBank = () => {
    return (
      <View className="box-border w-full px-8 bg-white">
        <SelectItem
          label="银行名称"
          leftImage={bankInfoStore.info.logoUrl}
          value={bankInfoStore.info.bankName}
          select={() => toggleBankPopupShow('bank')}
        />
        <InputItem
          key="账户名称"
          label="账户名称"
          value={bankInfoStore.info.accName}
          placeholder="请输入"
          onBlur={val => changeVal(val, 'accName')}
        />
        {/* <InputItem
          key="银行卡号"
          label="银行卡号"
          inputType="number"
          value={info?.cardNo}
          placeholder="请输入"
          onBlur={val => handleConfim('cardNo', val)}
        /> */}
        <SelectItem
          label="银行所在地区"
          value={addressName}
          select={() => setAddressPopupShow(true)}
        />
        <SelectItem
          label="银行支行名称"
          value={bankInfoStore.info.bankBranchName || ''}
          select={() => toggleBankPopupShow('branch')}
        />
      </View>
    );
  };

  // 完成银行卡
  const finishCard = useMemo(() => {
    const { cardNo } = bankInfoStore.info;
    return cardNo;
  }, [bankInfoStore.info]);

  // 完成身份证
  const finishCert = useMemo(() => {
    const { certNo, certValidityType, certBeginDate, certEndDate } = bankInfoStore.info;
    return certValidityType ? certNo && certBeginDate : certNo && certBeginDate && certEndDate;
  }, [bankInfoStore.info]);

  // 识别银行卡入口
  const renderOcrBankCard = () => {
    return (
      <>
        <View className="px-8 mt-15 mb-11">
          <Text className="font-semibold text-16 text-2C2A2D">信息快速填写</Text>
        </View>
        <View className="box-border flex flex-row items-center justify-between px-12 mb-12 bg-white w-359 h-72 rounded-4">
          <View className="h-22">
            <Text className="font-semibold text-000000 text-16">银行卡号</Text>
          </View>
          <View
            className="box-border flex items-center justify-center border border-solid w-60 h-25 rounded-4 border-F8BF82"
            onClick={() => jumpOcrPage('perfectbank')}
          >
            <Text className="font-medium text-F8BF82 text-12">
              {finishCard ? '已完成' : '去完成'}
            </Text>
          </View>
        </View>
      </>
    );
  };

  // 识别身份证入口
  const renderOcrCertNo = () => {
    return (
      <View className="box-border flex flex-row items-center justify-between px-12 mb-12 bg-white w-359 h-72 rounded-4">
        <View className="h-22">
          <Text className="font-semibold text-000000 text-16 ">身份信息</Text>
        </View>
        <View
          className="box-border flex items-center justify-center border border-solid w-60 h-25 rounded-4 border-F8BF82"
          onClick={() => jumpOcrPage('perfectcert')}
        >
          <Text className="font-medium text-F8BF82 text-12">
            {finishCert ? '已完成' : '去完成'}
          </Text>
        </View>
      </View>
    );
  };

  const handleConfirmAdd = async () => {
    Taro.showLoading();
    let allRes;
    const {
      cardType,
      bankName,
      accName,
      cardNo,
      bankCode,
      bankBranchName,
      bankBranchCode,
      logoUrl,
      province,
      area,
      bankCardImage,
      certNo,
      certNoType,
      certValidityType,
      certBeginDate,
      certEndDate,
    } = bankInfoStore.info;
    console.log('bankInfo::', bankInfoStore.info);
    if (!isPaySettingsPage) {
      // 提现新增
      let bindCardData: any = {
        userId: userStore.userid,
        cardName: accName,
        cardNo,
        cardType,
        provId: province,
        areaId: area,
        bankName,
        bankCode,
        logoUrl,
      };
      console.log('active', active, typeof active);
      if (cardType) {
        // 对私
        bindCardData.certNo = certNo;
        bindCardData.certValidityType = certValidityType;
        bindCardData.certBeginDate = certBeginDate.replace('.', '').replace('.', '');
        bindCardData.certEndDate = certValidityType
          ? null
          : certEndDate.replace('.', '').replace('.', '');
      } else {
        // 对公
        bindCardData.branchCode = bankBranchCode;
      }
      console.log('bindCardData:', bindCardData);
      const withdrawApiUrl = params.id
        ? 'member-service/withdraw/updateSettleCard'
        : 'member-service/withdraw/bindCard';
      allRes = await request.post(withdrawApiUrl, bindCardData);
    } else {
      // 对公账号提供的校验不通过
      if (!validateBankCardNumber(cardNo) && cardType) {
        Taro.showToast({
          title: '卡号不正确',
          icon: 'none',
        });
        return;
      }

      // 对私没有身份证号
      if (!cardType && certNoType && certNo && !validateIdCard(certNo)) {
        Taro.showToast({
          title: '身份证号不正确',
          icon: 'none',
        });
        return;
      }

      const body: any = {
        accName, // 账户名
        cardNo, // 卡号
        bankCode, // 银行编号
        bankName, // 银行名称
        // channelId: '', // 绑卡渠道
        cardType: cardType ? 'P' : 'E', // 卡类型
        logoUrl,
      };
      if (cardType) {
        // 对私
      } else {
        // 对公
        body.bankBranchCode = bankBranchCode;
        body.bankBranchName = bankBranchName;
        body.province = province;
        body.area = area;
      }
      allRes = await request.post('trade-service/v1/paymentCard/add', body);
    }
    console.log('绑定allRes:::', allRes);
    Taro.hideLoading();
    if (!allRes?.err) {
      // 发送消息刷新上级页面
      emit('bank-add');
      Taro.showToast({
        title: '操作成功',
        icon: 'none',
      });
      navigateBack();
    }
  };

  return (
    <SFLayout showNavigation navigationOptions={{ title, showLeftIcon: true, leftIcon: 'back' }}>
      <View className="box-border w-screen h-full px-8 pb-12 bg-FAFAFA">
        <View className="box-border w-full h-screen">
          {/* {isPrivateWallet && (
            <View className="flex flex-row items-center">
              <SFTabAction
                tabs={tabList}
                active={active}
                onChange={index => {}}
                className="mt-16"
              />
            </View>
          )} */}
          <View className="w-full" style={{ height: scrollViewHeight }}>
            <View className="pt-12 pb-8 pl-8 mt-12 font-semibold bg-white text-16">基本信息</View>
            <SFKeyValue
              title="银行账户类型"
              className="px-8 bg-white"
              showMore={isPublicWallet}
              onClick={() => {
                if (!isPublicWallet) return;
                setOptionPopupShow(true);
              }}
              value={tabList[bankInfoStore.info.cardType]}
            />
            {Boolean(bankInfoStore.info.cardType) && isPaySettingsPage && renderPrivateBank()}
            {Boolean(bankInfoStore.info.cardType) &&
              !isPaySettingsPage &&
              renderPrivateBankWithDraw()}
            {!Boolean(bankInfoStore.info.cardType) && renderPublicBank()}
            {renderOcrBankCard()}
            {Boolean(bankInfoStore.info.cardType) && !isPaySettingsPage && renderOcrCertNo()}
          </View>

          <BottomButton disabled={disabled} btnText="添加" onConfirm={handleConfirmAdd} />
        </View>
        <BrankListPopup
          popupTitle="请选择银行"
          show={bankPopupShow}
          bankType={bankType.current}
          selectBankCode={bankInfoStore.info.bankCode}
          onConfirm={val => handleBankConfirm(val)}
          onCancel={() => toggleBankPopupShow('')}
        />
        {/* <CardTypeListPopup
          popupTitle="请选择证件类型"
          show={cardTypePopupShow}
          onConfirm={val => handleConfrimCertType(val)}
          onCancel={() => setCardTypePopupShow(false)}
        /> */}
        <SFAddressPicker
          show={addressPopupShow}
          onConfirm={val => handleConfimAddress(val)}
          onCancel={() => setAddressPopupShow(false)}
          hideDistricts
          value={addressLocalVal || []}
        />
        {/* <SFDatePicker
          show={datePopupShow}
          onConfirm={val => handleConfimData(val)}
          onCancel={() => toggleDatePickerShow('')}
          value={dateVal[`${formKey}Info`]?.value || []}
        /> */}
        <ScrollableOptionPanel
          show={optionPopupShow}
          onCancel={() => setOptionPopupShow(false)}
          title="请选择银行账户类型"
          height={300}
          list={['对公', '对私']}
          onConfirm={confirmCardType}
        />
      </View>
    </SFLayout>
  );
}
