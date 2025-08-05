import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image, ScrollView, Input, Picker } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFButton from '@/components/SFButton';
import SFTabAction from '@/components/SFTabAction';
import SFKeyValue from '@/components/SFKeyValue';
import SFKeyInput from '@/components/SFKeyInput';
import SFDatePicker from '@/components/SFDatePicker';
import SFAddressPicker from '@/components/SFAddressPicker';
import SFKeyCheckbox from '@/components/SFKeyCheckbox';
import KeyTextarea from '@/components/SFKeyTextarea';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useIdTypeHook } from '@/hooks/useIdTypeHook';
import { IOpenUserAccountReq, useOpenAccountHook } from '@/pages/user/wallet/create/hook';
import ScrollableOptionPanel from '@/pages/user/wallet/create/components/ScrollableOptionPanel';
import classNames from 'classnames';
import { isAndroid, isIOS } from '@/utils/platform';
import { bottomSafeArea, pix2px } from '@/utils/screen';
import { useCreateWalletStore, useUserStore } from '@/store';
import SFImage from '@/components/SFImage';
import Taro from '@tarojs/taro';
import { checkImagePermissionAndroid } from '@/utils/tools';
import { showError } from '@/utils/toast';
import { openSettings } from 'react-native-permissions';
import { uploadFile } from '@/utils/upload';
import request from '@/utils/request';
import ChangeInputPopup from '@/pages/user/components/ChangeInputPopup';
import { navigateTo } from '@/utils/router';
import SpecModal from '../settings/storeset/components/SpecModal';
import { useStoreInfo } from '../hooks/useStoreInfo';

const stepList = [
  {
    title: '开通物鱼钱包',
    step: 1,
  },
  {
    title: '完善信息',
    step: 2,
  },
  {
    title: '设置店铺',
    step: 3,
  },
];

interface IRefundInfo {
  name: string;
  phoneNumber: string;
  isDefault: number;
  addressType: number;
  detailAddress: string;
  provinceAddressCode: string;
  provinceName: string;
  cityAddressCode: string;
  cityName: string;
  districtAddressCode: string;
  districtName: string;
}

interface IStoreInfo {
  storeName: string;
  storeLogo: string;
  contactPhone: string;
  id: string;
}

export default function CreateWallet() {
  //   const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  /**
   * 第一步
   */
  // 注册账号时的信息
  const { storeInfo: baseStoreInfo, onGetStoreInfo } = useStoreInfo();
  // 公司注册地弹窗
  const addressStr = useRef<string>(''); // 地址值
  const [addressPopupShow, setAddressPopupShow] = useState<boolean>(false);
  const createWalletStore = useCreateWalletStore(); // Info全局对象
  const [optionPopupShow, setOptionPopupShow] = useState<boolean>(false);
  // 钱包类型弹窗
  const onOptionPopupClose = useCallback(() => {
    setOptionPopupShow(false);
  }, []);
  // 变更值
  const handleValChange = useCallback(
    (value: string | number, key: keyof IOpenUserAccountReq) => {
      console.log('handleValChange', value, key);
      let _val = value;
      if (key === 'registerType') _val = value === '个人用户' ? 1 : 0;
      createWalletStore.setValue(key, _val);
      setOptionPopupShow(false);
    },
    [createWalletStore.info],
  );
  // 默认营业执照
  useEffect(() => {
    if (
      baseStoreInfo &&
      baseStoreInfo.businessLicenseImagesUrls &&
      baseStoreInfo.businessLicenseImagesUrls.length
    ) {
      handleValChange(baseStoreInfo.businessLicenseImagesUrls[0], 'licenseImage');
    }
  }, [baseStoreInfo]);
  // 完成营业执照
  const finishLicense = useMemo(() => {
    const { regName, licenseCode, licenseValidityType, licenseBeginDate } = createWalletStore.info;
    return regName && licenseCode && licenseValidityType && licenseBeginDate;
  }, [createWalletStore.info]);

  // 完成法人
  const finishLegal = useMemo(() => {
    const { legalName, legalCertNo, legalCertValidityType, legalCertBeginDate } =
      createWalletStore.info;
    return legalName && legalCertNo && legalCertValidityType && legalCertBeginDate;
  }, [createWalletStore.info]);

  // 完成身份证
  const finishCert = useMemo(() => {
    const { name, certNo, certValidityType, certBeginDate } = createWalletStore.info;
    return name && certNo && certValidityType && certBeginDate;
  }, [createWalletStore.info]);

  // 禁用提交
  const disabledStep1 = useMemo(() => {
    const {
      regDetail,
      contactName,
      contactMobile,
      regProvId,
      regAreaId,
      regDistrictId,
      mobileNo,
      registerType,
    } = createWalletStore.info;
    console.log(
      '🚀 ~ disabledStep1 ~ createWalletStore.info:',
      createWalletStore.info,
      finishLicense,
      finishLegal,
    );

    return registerType === 0
      ? !regDetail ||
          !contactName ||
          !contactMobile ||
          !regProvId ||
          !regAreaId ||
          !regDistrictId ||
          !finishLicense ||
          !finishLegal
      : !mobileNo || !finishCert;
  }, [createWalletStore.info, finishLicense, finishLegal, finishCert]);

  // 跳转页面
  const jumpPage = (path: string) => {
    const url =
      path === 'perfectlicense'
        ? '/pages/user/applyseller/perfectlicense/index'
        : path === 'perfectlegal'
          ? '/pages/user/applyseller/perfectlegal/index'
          : '/pages/user/applyseller/perfectperson/index';
    navigateTo({
      url,
    });
  };

  // 提交 开通账户
  const submitOpenAccount = async () => {
    const body = {
      userId: useUserStore.getState().userid,
      ...createWalletStore.info,
    };
    const { err, res } = await request.post('member-service/acount/openThirdAccount', body, {
      needLoading: true,
    });
    if (!err) {
      Taro.showToast({
        title: '开通成功',
        icon: 'success',
      });
      return true;
    } else {
      // Taro.showToast({
      //   title: '开通失败' + (err?.msg || ''),
      //   icon: 'none',
      // });
      return false;
    }
  };

  /**
   * 第二步
   */
  const [refundInfo, setRefundInfo] = useState<IRefundInfo>({
    name: '',
    phoneNumber: '',
    isDefault: 1,
    addressType: 0,
    detailAddress: '',
    provinceAddressCode: '',
    provinceName: '',
    cityAddressCode: '',
    cityName: '',
    districtAddressCode: '',
    districtName: '',
  });
  const handleValChange2 = useCallback(
    (value: string | number | object, key?: keyof IRefundInfo) => {
      if (!key) {
        setRefundInfo({ ...refundInfo, ...(value as object) } as IRefundInfo);
      } else {
        setRefundInfo({ ...refundInfo, [key]: value } as IRefundInfo);
      }
    },
    [refundInfo],
  );

  const handleAddressChange = ({ value }: { value: any[] }) => {
    const [province, city, district] = value;
    const str = `${province.name} ${city.name} ${district.name}`.replace('市辖区', '');
    handleValChange(str, 'addressStr');
    if (step === 1) {
      handleValChange(province.addressCode, 'regProvId');
      handleValChange(city.addressCode, 'regAreaId');
      handleValChange(district.addressCode, 'regDistrictId');
    } else if (step === 2) {
      handleValChange2({
        provinceAddressCode: province.addressCode,
        provinceName: province.name,
        cityAddressCode: city.addressCode,
        cityName: city.name === '市辖区' ? '' : city.name,
        districtAddressCode: district.addressCode,
        districtName: district.name,
      });
    }
  };

  const disabledStep2 = useMemo(() => {
    console.log('🚀 ~ disabledStep2 ~ refundInfo:', refundInfo);
    const {
      name,
      phoneNumber,
      provinceAddressCode,
      cityAddressCode,
      districtAddressCode,
      detailAddress,
    } = refundInfo;
    return (
      !name ||
      !phoneNumber ||
      !provinceAddressCode ||
      !cityAddressCode ||
      !districtAddressCode ||
      !detailAddress
    );
  }, [refundInfo]);

  const submitRefundAddress = async () => {
    const body = {
      ...refundInfo,
    };
    const { err, res } = await request.post('member-service/userAddresses/add', body, {
      needLoading: true,
    });
    if (!err) {
      Taro.showToast({
        title: '添加成功',
        icon: 'success',
      });
      return true;
    } else {
      return false;
    }
  };

  /**
   * 第三步
   */
  const [storeInfo, setStoreInfo] = useState<IStoreInfo>({
    storeName: '',
    storeLogo: '',
    contactPhone: '',
    id: '',
  });
  const [inputPopupShow, setInputPopupShow] = useState<boolean>(false);
  const handleValChange3 = useCallback(
    (value: string | number, key: keyof IStoreInfo) => {
      setStoreInfo({ ...storeInfo, [key]: value } as IStoreInfo);
      setInputPopupShow(false);
    },
    [storeInfo],
  );
  const disabledStep3 = useMemo(() => {
    return !storeInfo.storeName || !storeInfo.storeLogo || !storeInfo.contactPhone;
  }, [storeInfo]);
  const initStoreInfo = async () => {
    // 获取店铺信息
    const { res, err } = await request.post<IStoreInfo>(
      'member-service/sellerInfo/getCurrentSellerInfo',
    );
    if (res) setStoreInfo(res);
  };
  const newUpdateStoreLogoId = useRef<null | number>(null);
  const submitUpdateStoreInfo = async () => {
    const sellerInfo: any = {
      storeName: storeInfo.storeName,
      contactPhone: storeInfo.contactPhone,
    };
    if (newUpdateStoreLogoId.current) {
      sellerInfo.storeLogo = newUpdateStoreLogoId.current;
    }
    const { res, err } = await request.post('member-service/sellerInfo/updateStoreInfo', {
      sellerInfo,
    });
    if (!err) {
      Taro.showToast({
        title: '修改成功',
        icon: 'none',
      });
      return true;
    }
    return false;
  };
  const handleClickStoreLogo = () => {
    Taro.showActionSheet({
      itemList: ['拍照', '从相册中选择'],
      success: ({ tapIndex }) => {
        console.log('🚀 ~ handleClick ~ tapIndex:', tapIndex);
        setTimeout(async () => {
          const pass = await checkImagePermissionAndroid(tapIndex);
          if (!pass) {
            return;
          }
          Taro.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: [tapIndex === 0 ? 'camera' : 'album'],
            success(res) {
              console.log('🚀 ~ success ~ res:', res);
              _uploadFile(res.tempFiles[0]);
            },
            fail(err) {
              if (err?.errMsg?.includes('denied')) {
                showError(tapIndex === 0 ? '请在设置中打开相机权限' : '请在设置中打开相册权限');
                setTimeout(() => {
                  openSettings();
                }, 1000);
              }
            },
          });
        }, 500);
      },
    }).catch(e => {});
  };
  const _uploadFile = async (file: Taro.chooseImage.ImageFile) => {
    // 开始上传
    try {
      const { rawFileUrl, url, id } = await uploadFile(file.path);
      const _file = {
        rawFileUrl,
        url,
        id,
        loading: false,
      };
      newUpdateStoreLogoId.current = id;
      // 更新文件
      handleValChange3(_file.url, 'storeLogo');
    } catch (e) {
      showError(e?.msg || '上传失败');
    }
    // });
  };

  //   const dateShowType = useRef<
  //     'top-start' | 'top-end' | 'center-start' | 'center-end' | 'person-start' | 'person-end'
  //   >('top-start');
  //   const legalCertTypeText = useRef<string>('');
  //   const certTypeText = useRef<string>('');
  //   const { info, setInfo, buttonDisabled, handleSubmit } = useOpenAccountHook();
  //   const { list } = useIdTypeHook();
  //   const handleInputChange = useCallback(
  //     (value: string, key: keyof IOpenUserAccountReq) => {
  //       setInfo({ ...info, [key]: value });
  //     },
  //     [info],
  //   );

  //   const handleDateChange = ({ value }: { value: string }) => {
  //     if (dateShowType.current === 'top-start') {
  //       handleInputChange(value, 'licenseBeginDate');
  //     } else if (dateShowType.current === 'top-end') {
  //       handleInputChange(value, 'licenseEndDate');
  //     } else if (dateShowType.current === 'center-start') {
  //       handleInputChange(value, 'legalCertBeginDate');
  //     } else if (dateShowType.current === 'center-end') {
  //       handleInputChange(value, 'legalCertEndDate');
  //     } else if (dateShowType.current === 'person-start') {
  //       handleInputChange(value, 'certBeginDate');
  //     } else if (dateShowType.current === 'person-end') {
  //       handleInputChange(value, 'certEndDate');
  //     }
  //   };

  //   const handleOptionConfirm = (_item: string, index) => {
  //     setOptionPopupShow(false);
  //     const item = list[index];
  //     if (info.registerType === 0) {
  //       // 企业
  //       setInfo({
  //         ...info,
  //         legalCertType: item.id,
  //       });
  //       legalCertTypeText.current = item.name;
  //     } else {
  //       setInfo({
  //         ...info,
  //         certType: item.id,
  //       });
  //       certTypeText.current = item.name;
  //     }
  //   };

  //   const renderCorporationTop = () => {
  //     return (
  //       <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
  //         <SFKeyInput
  //           title="企业名称"
  //           value={info.regName}
  //           onInput={handleInputChange}
  //           valueKey="regName"
  //           maxLength={64}
  //         />
  //         <SFKeyInput
  //           title="统一社会信用代码"
  //           value={info.licenseCode}
  //           onInput={handleInputChange}
  //           valueKey="licenseCode"
  //           maxLength={18}
  //         />
  //         <SFKeyCheckbox
  //           title="营业执照有效期"
  //           checkedString="长期有效"
  //           valueKey="licenseValidityType"
  //           trueValue="1"
  //           falseValue="0"
  //           checked={info.licenseValidityType === '1'}
  //           onChange={handleInputChange}
  //         />
  //         <SFKeyValue
  //           title="开始时间"
  //           onClick={() => {
  //             dateShowType.current = 'top-start';
  //             setDatePopupShow(true);
  //           }}
  //           value={info.licenseBeginDate}
  //         />
  //         {info.licenseValidityType === '0' && (
  //           <SFKeyValue
  //             title="结束时间"
  //             onClick={() => {
  //               dateShowType.current = 'top-end';
  //               setDatePopupShow(true);
  //             }}
  //             value={info.licenseEndDate}
  //           />
  //         )}
  //         <SFKeyValue
  //           title="公司注册地"
  //           onClick={() => setAddressPopupShow(true)}
  //           value={addressStr.current}
  //         />
  //         <KeyTextarea
  //           type="textarea"
  //           title="详细地址"
  //           placeholder="街道、楼牌号等  "
  //           value={info.regDetail}
  //           // value={detailAddress}
  //           onChange={_val => handleInputChange(_val, 'regDetail')}
  //         />
  //       </View>
  //     );
  //   };

  //   const headerTips = () => {
  //     return (
  //       <View className="box-border w-full px-8 my-8">
  //         <View className="box-border flex flex-row items-center w-full px-4 h-30 bg-F8828233 rounded-2">
  //           <SvgImage name="svg_red-notice" className="w-10 h-10" />
  //           <Text className="ml-4 font-medium text-F15D5D text-10">
  //             提交物鱼钱包的开通信息后目前不支持修改，请谨慎操作。
  //           </Text>
  //         </View>
  //       </View>
  //     );
  //   };

  //   const renderCorporationCenter = () => {
  //     return (
  //       <View className="box-border flex flex-col px-8 pt-8 pb-12 mt-12 bg-white w-359">
  //         <SFKeyInput
  //           title="法人姓名"
  //           value={info.legalName}
  //           onInput={handleInputChange}
  //           valueKey="legalName"
  //         />

  //         <SFKeyValue
  //           title="法人证件类型"
  //           onClick={() => {
  //             setOptionPopupShow(true);
  //           }}
  //           value={legalCertTypeText.current}
  //         />
  //         <SFKeyInput
  //           title="法人证件号码"
  //           value={info.legalCertNo}
  //           onInput={handleInputChange}
  //           valueKey="legalCertNo"
  //           type="idcardpad"
  //         />
  //         <SFKeyCheckbox
  //           title="法人证件有效期"
  //           checkedString="长期有效"
  //           valueKey="legalCertValidityType"
  //           trueValue="1"
  //           falseValue="0"
  //           checked={info.legalCertValidityType === '1'}
  //           onChange={handleInputChange}
  //         />
  //         <SFKeyValue
  //           title="开始时间"
  //           onClick={() => {
  //             dateShowType.current = 'center-start';
  //             setDatePopupShow(true);
  //           }}
  //           value={info.legalCertBeginDate}
  //         />
  //         {info.legalCertValidityType === '0' && (
  //           <SFKeyValue
  //             title="结束时间"
  //             onClick={() => {
  //               dateShowType.current = 'center-end';
  //               setDatePopupShow(true);
  //             }}
  //             value={info.legalCertEndDate}
  //           />
  //         )}
  //       </View>
  //     );
  //   };

  //   const renderCorporationBottom = () => {
  //     return (
  //       <View className="box-border flex flex-col px-8 pt-8 pb-12 mt-12 bg-white w-359">
  //         <SFKeyInput
  //           title="联系人姓名"
  //           value={info.contactName}
  //           onInput={handleInputChange}
  //           valueKey="contactName"
  //         />
  //         <SFKeyInput
  //           title="联系人手机号"
  //           value={info.contactMobile}
  //           onInput={handleInputChange}
  //           valueKey="contactMobile"
  //           type="number"
  //         />
  //       </View>
  //     );
  //   };

  //   const renderPerson = () => {
  //     return (
  //       <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
  //         <SFKeyInput title="姓名" value={info.name} onInput={handleInputChange} valueKey="name" />
  //         <SFKeyValue
  //           title="证件类型"
  //           onClick={() => {
  //             setOptionPopupShow(true);
  //           }}
  //           value={certTypeText.current}
  //         />
  //         <SFKeyInput
  //           title="证件号码"
  //           value={info.certNo}
  //           onInput={handleInputChange}
  //           valueKey="certNo"
  //           type="idcard"
  //         />
  //         <SFKeyCheckbox
  //           title="证件有效期"
  //           checkedString="长期有效"
  //           valueKey="certValidityType"
  //           trueValue="1"
  //           falseValue="0"
  //           checked={info.certValidityType === '1'}
  //           onChange={handleInputChange}
  //         />
  //         <SFKeyValue
  //           title="开始时间"
  //           onClick={() => {
  //             dateShowType.current = 'person-start';
  //             setDatePopupShow(true);
  //           }}
  //           value={info.certBeginDate}
  //         />
  //         {info.certValidityType === '0' && (
  //           <SFKeyValue
  //             title="结束时间"
  //             onClick={() => {
  //               dateShowType.current = 'person-end';
  //               setDatePopupShow(true);
  //             }}
  //             value={info.certEndDate}
  //           />
  //         )}
  //         <SFKeyInput
  //           title="联系人手机号"
  //           value={info.mobileNo}
  //           onInput={handleInputChange}
  //           valueKey="mobileNo"
  //         />
  //       </View>
  //     );
  //   };
  const router = Taro.useRouter();
  const [step, setStep] = useState(Number(router.params.step) || 1);
  Taro.useLoad(() => {
    if (!router.params.step || Number(router.params.step) === 1) {
      onGetStoreInfo();
    }
    if (Number(router.params.step) === 3) {
      initStoreInfo();
    }
  });

  interface IOpenCheck {
    openFlag: boolean;
    openStep: number;
  }
  const checkStep = async () => {
    const { res, err } = await request.post<IOpenCheck>(
      'member-service/sellerInfo/getSellerOpenCheck',
      {},
      { needLoading: true },
    );
    if (res) {
      if (!res.openFlag && res.openStep >= 0) {
        return res.openStep;
      } else {
        Taro.redirectTo({
          url: '/pages/user/applyseller/success/index',
        });
        return false;
      }
    }
    return false;
  };
  const handleNext = async () => {
    if (disabled) return;
    if (step === 1) {
      const res = await submitOpenAccount();
      if (!res) return;
      const _step = await checkStep();
      // addressStr.current = '';
      handleValChange('', 'addressStr');
      if (_step) setStep(_step);
    }
    if (step === 2) {
      const res = await submitRefundAddress();
      if (!res) return;
      const _step = await checkStep();
      if (_step) setStep(_step);
      initStoreInfo();
    }
    if (step === 3) {
      const res = await submitUpdateStoreInfo();
      if (!res) return;
      Taro.redirectTo({
        url: '/pages/user/applyseller/success/index',
      });
    }
  };
  const topHeight = useMemo(() => (step === 1 ? 136 : 104), [step]);
  const bottomHeight = 103 + (isIOS() ? bottomSafeArea() : 0);
  const bottomMargin = pix2px(isIOS() ? bottomSafeArea() : 0) + 'px';
  const { containerHeight } = useScrollViewHook({ topHeight, bottomHeight });

  const renderStep = () => {
    return (
      <View className="px-20 pt-20 pb-12">
        <View className="flex flex-row justify-between">
          {stepList.map(item => {
            return (
              <View
                key={item.step}
                className={classNames(
                  'flex flex-col items-center relative',
                  step !== 1 && 'mb-17',
                  item.step === 2 && 'pr-16',
                )}
              >
                {item.step <= 2 && (
                  <View
                    className={classNames(
                      'w-90 h-3 absolute top-12',
                      item.step < step ? 'bg-F8BF82' : 'bg-D7D7D7',
                      item.step === 1 ? 'left-56' : 'left-51',
                    )}
                  ></View>
                )}
                <View
                  className={classNames(
                    'w-24 h-24 rounded-12 flex items-center justify-center',
                    item.step > step ? 'bg-D7D7D7' : 'bg-F8BF8266',
                  )}
                >
                  {item.step !== step && (
                    <View>
                      <Text
                        className={classNames(
                          'text-16',
                          item.step < step ? 'text-F8BF82' : 'text-FFFFFF',
                        )}
                      >
                        {item.step}
                      </Text>
                    </View>
                  )}
                  {item.step === step && <View className="w-10 h-10 rounded-5 bg-F8BF82"></View>}
                </View>
                <View>
                  <Text
                    className={classNames(
                      item.step < step
                        ? 'text-12 mt-12 text-F8BF82 font-semibold'
                        : item.step === step
                          ? 'text-12 mt-12 text-2C2A2D'
                          : 'text-12 mt-12 text-BDBDBD',
                    )}
                  >
                    {item.title}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        {step === 1 && (
          <View className="mt-18">
            <Text className="text-12 text-6A6A6A">
              物鱼钱包将用于订单收款。钱包余额可在物鱼内购买同行的商品或提现到银行卡
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return null;
    }
  };

  const renderStep1 = () => {
    return (
      <View>
        <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
          <View className="pt-4 mb-4">
            <Text className="text-16 font-semibold ">基本信息</Text>
          </View>
          <SFKeyValue
            title="钱包类型"
            onClick={() => {
              setOptionPopupShow(true);
            }}
            showMore
            value={createWalletStore.info.registerType === 0 ? '企业用户' : '个人用户'}
          />
          {createWalletStore.info.registerType === 0 && (
            <>
              <SFKeyValue
                key="addressStep1"
                title="公司注册地"
                onClick={() => setAddressPopupShow(true)}
                value={createWalletStore.info.addressStr}
              />
              <KeyTextarea
                type="textarea"
                title="详细地址"
                placeholder="街道、楼牌号等  "
                fontMedium
                value={createWalletStore.info.regDetail}
                onChange={_val => handleValChange(_val, 'regDetail')}
              />
              {/* <SFKeyInput
                title="详细地址"
                placeholder="街道、楼牌号等"
                rightWidth="70%"
                value={createWalletStore.info.regDetail}
                onInput={}
                valueKey="contactName"
              /> */}
              <SFKeyInput
                title="联系人姓名"
                value={createWalletStore.info.contactName}
                onInput={_val => handleValChange(_val, 'contactName')}
                valueKey="contactName"
              />
              <SFKeyInput
                title="联系人手机号"
                value={createWalletStore.info.contactMobile}
                onInput={_val => handleValChange(_val, 'contactMobile')}
                valueKey="contactMobile"
                type="number"
              />
            </>
          )}
          {createWalletStore.info.registerType === 1 && (
            <SFKeyInput
              title="联系人手机号"
              value={createWalletStore.info.mobileNo}
              onInput={_val => handleValChange(_val, 'mobileNo')}
              valueKey="mobileNo"
              type="number"
            />
          )}
        </View>
        <View className="mt-15 mb-12">
          <Text className="text-16 font-semibold">信息快速填写</Text>
        </View>
        {createWalletStore.info.registerType === 0 && (
          <View className="w-359 h-48 flex flex-row justify-between items-center px-12 bg-white rounded-4 mb-12 box-border">
            <View className="h-22">
              <Text className="font-semibold text-000000 text-16 ">营业执照</Text>
            </View>
            <View
              className="w-60 h-25 rounded-4 flex items-center justify-center box-border border border-solid	border-F8BF82"
              onClick={() => jumpPage('perfectlicense')}
            >
              <Text className="font-medium text-F8BF82 text-12 ">
                {finishLicense ? '已完成' : '去完成'}
              </Text>
            </View>
          </View>
        )}
        {createWalletStore.info.registerType === 0 && (
          <View className="w-359 h-48 flex flex-row justify-between items-center px-12 bg-white rounded-4 mb-12 box-border">
            <View className="h-22">
              <Text className="font-semibold text-000000 text-16 ">法人身份证</Text>
            </View>
            <View
              className="w-60 h-25 rounded-4 flex items-center justify-center box-border border border-solid	border-F8BF82"
              onClick={() => jumpPage('perfectlegal')}
            >
              <Text className="font-medium text-F8BF82 text-12 ">
                {finishLegal ? '已完成' : '去完成'}
              </Text>
            </View>
          </View>
        )}
        {createWalletStore.info.registerType === 1 && (
          <View className="w-359 h-48 flex flex-row justify-between items-center px-12 bg-white rounded-4 mb-12 box-border">
            <View className="h-22">
              <Text className="font-semibold text-000000 text-16 ">身份证</Text>
            </View>
            <View
              className="w-60 h-25 rounded-4 flex items-center justify-center box-border border border-solid	border-F8BF82"
              onClick={() => jumpPage('perfectperson')}
            >
              <Text className="font-medium text-F8BF82 text-12 ">
                {finishCert ? '已完成' : '去完成'}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderStep2 = () => {
    return (
      <View>
        <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
          <View className="pt-4 mb-12">
            <Text className="text-16 font-semibold ">退货地址</Text>
          </View>
          <View className="mb-12">
            <Text className="text-12">当订单产生退货时，将默认使用该地址</Text>
          </View>
          <SFKeyInput
            title="收货人"
            value={refundInfo.name}
            onInput={_val => handleValChange2(_val, 'name')}
            valueKey="name"
          />
          <SFKeyInput
            title="手机号"
            value={refundInfo.phoneNumber}
            onInput={_val => handleValChange2(_val, 'phoneNumber')}
            valueKey="phoneNumber"
            type="number"
          />
          <SFKeyValue
            key="addressStep2"
            title="所在地区"
            onClick={() => setAddressPopupShow(true)}
            value={createWalletStore.info.addressStr}
          />
          <KeyTextarea
            type="textarea"
            title="详细地址"
            placeholder="街道、楼牌号等  "
            value={refundInfo.detailAddress}
            onChange={_val => handleValChange2(_val, 'detailAddress')}
          />
        </View>
      </View>
    );
  };

  const renderStep3 = () => {
    return (
      <View>
        <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
          <View className="pt-4 mb-4">
            <Text className="text-16 font-semibold ">店铺基本信息</Text>
          </View>
          <SFKeyValue title="店铺ID" showMore={false} value={storeInfo.id} />
          <SFKeyValue
            title="店铺名称"
            value={storeInfo.storeName}
            onClick={() => setInputPopupShow(true)}
          />
          <SFKeyInput
            type="number"
            title="客服电话"
            value={storeInfo.contactPhone}
            onInput={_val => handleValChange3(_val, 'contactPhone')}
          />
          <View
            className="flex flex-row items-center box-border justify-between bg-white"
            onClick={handleClickStoreLogo}
          >
            <View>
              <Text className="text-14">店铺头像</Text>
            </View>
            <View className="py-12 flex">
              <SFImage
                src={
                  storeInfo.storeLogo || 'https://static.wuyushepin.com/static/img/1120-8n3C5f.png'
                }
                className="w-48 h-48"
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  const disabled = useMemo(() => {
    return (
      (step === 1 && disabledStep1) ||
      (step === 2 && disabledStep2) ||
      (step === 3 && disabledStep3)
    );
  }, [disabledStep1, disabledStep2, disabledStep3]);
  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '申请物鱼卖家',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-F9F9F9"
    >
      {renderStep()}
      <KeyboardAwareScrollView scrollY style={{ flex: 1 }} className="px-8">
        {renderStepContent()}
      </KeyboardAwareScrollView>
      <View
        className="box-border w-full px-16 pt-10 pb-16 h-77"
        style={{ marginBottom: bottomMargin }}
      >
        <SFButton
          type="black"
          size="large"
          disabled={disabled}
          // className={classNames({ 'bg-D7D7D7! text-white': buttonDisabled })}
          // style={buttonDisabled ? { backgroundColor: '#D7D7D7', color: '#fff' } : undefined}
          onClick={handleNext}
        >
          {step === 3 ? '提交' : '下一步'}
        </SFButton>
      </View>

      {/*   <SFDatePicker
          show={datePopupShow}
          onConfirm={handleDateChange}
          onCancel={() => setDatePopupShow(false)}
          value={[]}
        />
        <SFAddressPicker
          show={addressPopupShow}
          onConfirm={handleAddressChange}
          onCancel={() => setAddressPopupShow(false)}
          value={[]}
        /> */}
      <SFAddressPicker
        show={addressPopupShow}
        onConfirm={handleAddressChange}
        onCancel={() => setAddressPopupShow(false)}
        value={[]}
      />
      <ScrollableOptionPanel
        show={optionPopupShow}
        onCancel={onOptionPopupClose}
        title="请选择钱包类型"
        height={300}
        list={['企业用户', '个人用户']}
        onConfirm={(v, index) => handleValChange(v, 'registerType')}
      />
      {/* <ChangeInputPopup
        show={inputPopupShow}
        value={storeInfo.storeName}
        onConfirm={_val => handleValChange3(_val, 'storeName')}
        onClose={() => setInputPopupShow(false)}
      /> */}
      <SpecModal
        initValue={storeInfo.storeName}
        title="店铺名称"
        isOpened={inputPopupShow}
        hanldeModalClose={() => setInputPopupShow(false)}
        handleModalConfirm={_val => handleValChange3(_val, 'storeName')}
      />
    </SFLayout>
  );
}
