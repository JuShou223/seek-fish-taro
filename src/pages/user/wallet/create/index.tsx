import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image, ScrollView, Input, Picker } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFButton from '@/components/SFButton';

import SFTabAction from '@/components/SFTabAction';
import { IOpenUserAccountReq, useOpenAccountHook } from '@/pages/user/wallet/create/hook';
import SFKeyValue from '@/components/SFKeyValue';
import SFKeyInput from '@/components/SFKeyInput';
import SFDatePicker from '@/components/SFDatePicker';
import SFAddressPicker from '@/components/SFAddressPicker';
import SFKeyCheckbox from '@/components/SFKeyCheckbox';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useIdTypeHook } from '@/hooks/useIdTypeHook';
import ScrollableOptionPanel from '@/pages/user/wallet/create/components/ScrollableOptionPanel';
import KeyTextarea from '@/components/SFKeyTextarea';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SvgImage from '@/components/base/SvgImage';

const tabList = ['企业用户', '个人用户'];

const CertTypeList = ['身份证'];

export default function CreateWallet() {
  const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  const [addressPopupShow, setAddressPopupShow] = useState<boolean>(false);
  const [optionPopupShow, setOptionPopupShow] = useState<boolean>(false);
  const dateShowType = useRef<
    'top-start' | 'top-end' | 'center-start' | 'center-end' | 'person-start' | 'person-end'
  >('top-start');
  const addressStr = useRef<string>('');
  const legalCertTypeText = useRef<string>('');
  const certTypeText = useRef<string>('');
  const { info, setInfo, buttonDisabled, handleSubmit } = useOpenAccountHook();
  const { list } = useIdTypeHook();
  const { containerHeight } = useScrollViewHook();
  const handleInputChange = useCallback(
    (value: string, key: keyof IOpenUserAccountReq) => {
      setInfo({ ...info, [key]: value });
    },
    [info],
  );

  const handleDateChange = ({ value }: { value: string }) => {
    if (dateShowType.current === 'top-start') {
      handleInputChange(value, 'licenseBeginDate');
    } else if (dateShowType.current === 'top-end') {
      handleInputChange(value, 'licenseEndDate');
    } else if (dateShowType.current === 'center-start') {
      handleInputChange(value, 'legalCertBeginDate');
    } else if (dateShowType.current === 'center-end') {
      handleInputChange(value, 'legalCertEndDate');
    } else if (dateShowType.current === 'person-start') {
      handleInputChange(value, 'certBeginDate');
    } else if (dateShowType.current === 'person-end') {
      handleInputChange(value, 'certEndDate');
    }
  };

  const handleAddressChange = ({ value }: { value: any[] }) => {
    const [province, city, district] = value;
    addressStr.current = `${province.name} ${city.name} ${district.name}`.replace('市辖区', '');
    setInfo({
      ...info,
      regProvId: province.addressCode,
      regAreaId: city.addressCode,
      regDistrictId: district.addressCode,
    });
  };

  const onOptionPopupClose = useCallback(() => {
    setOptionPopupShow(false);
  }, []);

  const handleOptionConfirm = (_item: string, index) => {
    setOptionPopupShow(false);
    const item = list[index];
    if (info.registerType === 0) {
      // 企业
      setInfo({
        ...info,
        legalCertType: item.id,
      });
      legalCertTypeText.current = item.name;
    } else {
      setInfo({
        ...info,
        certType: item.id,
      });
      certTypeText.current = item.name;
    }
  };

  const renderCorporationTop = () => {
    return (
      <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
        <SFKeyInput
          title="企业名称"
          value={info.regName}
          onInput={handleInputChange}
          valueKey="regName"
          maxLength={64}
        />
        <SFKeyInput
          title="统一社会信用代码"
          value={info.licenseCode}
          onInput={handleInputChange}
          valueKey="licenseCode"
          maxLength={18}
        />
        <SFKeyCheckbox
          title="营业执照有效期"
          checkedString="长期有效"
          valueKey="licenseValidityType"
          trueValue="1"
          falseValue="0"
          checked={info.licenseValidityType === '1'}
          onChange={handleInputChange}
        />
        <SFKeyValue
          title="开始时间"
          onClick={() => {
            dateShowType.current = 'top-start';
            setDatePopupShow(true);
          }}
          value={info.licenseBeginDate}
        />
        {info.licenseValidityType === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'top-end';
              setDatePopupShow(true);
            }}
            value={info.licenseEndDate}
          />
        )}
        <SFKeyValue
          title="公司注册地"
          onClick={() => setAddressPopupShow(true)}
          value={addressStr.current}
        />
        <KeyTextarea
          type="textarea"
          title="详细地址"
          placeholder="街道、楼牌号等  "
          value={info.regDetail}
          // value={detailAddress}
          onChange={_val => handleInputChange(_val, 'regDetail')}
        />
      </View>
    );
  };

  const headerTips = () => {
    return (
      <View className="box-border w-full px-8 my-8">
        <View className="box-border flex flex-row items-center w-full px-4 h-30 bg-F8828233 rounded-2">
          <SvgImage name="svg_red-notice" className="w-10 h-10" />
          <Text className="ml-4 font-medium text-F15D5D text-10">
            提交物鱼钱包的开通信息后目前不支持修改，请谨慎操作。
          </Text>
        </View>
      </View>
    );
  };

  const renderCorporationCenter = () => {
    return (
      <View className="box-border flex flex-col px-8 pt-8 pb-12 mt-12 bg-white w-359">
        <SFKeyInput
          title="法人姓名"
          value={info.legalName}
          onInput={handleInputChange}
          valueKey="legalName"
        />

        <SFKeyValue
          title="法人证件类型"
          onClick={() => {
            setOptionPopupShow(true);
          }}
          value={legalCertTypeText.current}
        />
        <SFKeyInput
          title="法人证件号码"
          value={info.legalCertNo}
          onInput={handleInputChange}
          valueKey="legalCertNo"
          type="idcardpad"
        />
        <SFKeyCheckbox
          title="法人证件有效期"
          checkedString="长期有效"
          valueKey="legalCertValidityType"
          trueValue="1"
          falseValue="0"
          checked={info.legalCertValidityType === '1'}
          onChange={handleInputChange}
        />
        <SFKeyValue
          title="开始时间"
          onClick={() => {
            dateShowType.current = 'center-start';
            setDatePopupShow(true);
          }}
          value={info.legalCertBeginDate}
        />
        {info.legalCertValidityType === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'center-end';
              setDatePopupShow(true);
            }}
            value={info.legalCertEndDate}
          />
        )}
      </View>
    );
  };

  const renderCorporationBottom = () => {
    return (
      <View className="box-border flex flex-col px-8 pt-8 pb-12 mt-12 bg-white w-359">
        <SFKeyInput
          title="联系人姓名"
          value={info.contactName}
          onInput={handleInputChange}
          valueKey="contactName"
        />
        <SFKeyInput
          title="联系人手机号"
          value={info.contactMobile}
          onInput={handleInputChange}
          valueKey="contactMobile"
          type="number"
        />
      </View>
    );
  };

  const renderPerson = () => {
    return (
      <View className="box-border flex flex-col px-8 pt-8 pb-12 bg-white w-359">
        <SFKeyInput title="姓名" value={info.name} onInput={handleInputChange} valueKey="name" />
        <SFKeyValue
          title="证件类型"
          onClick={() => {
            setOptionPopupShow(true);
          }}
          value={certTypeText.current}
        />
        <SFKeyInput
          title="证件号码"
          value={info.certNo}
          onInput={handleInputChange}
          valueKey="certNo"
          type="idcard"
        />
        <SFKeyCheckbox
          title="证件有效期"
          checkedString="长期有效"
          valueKey="certValidityType"
          trueValue="1"
          falseValue="0"
          checked={info.certValidityType === '1'}
          onChange={handleInputChange}
        />
        <SFKeyValue
          title="开始时间"
          onClick={() => {
            dateShowType.current = 'person-start';
            setDatePopupShow(true);
          }}
          value={info.certBeginDate}
        />
        {info.certValidityType === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'person-end';
              setDatePopupShow(true);
            }}
            value={info.certEndDate}
          />
        )}
        <SFKeyInput
          title="联系人手机号"
          value={info.mobileNo}
          onInput={handleInputChange}
          valueKey="mobileNo"
        />
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '开通物鱼钱包',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-F9F9F9"
    >
      {headerTips()}
      <KeyboardAwareScrollView scrollY style={{ height: containerHeight - 157 }} className="px-8">
        <SFTabAction
          tabs={tabList}
          active={info.registerType}
          onChange={index => setInfo({ ...info, registerType: index })}
          className="mt-16"
        />
        {info.registerType === 0 && renderCorporationTop()}
        {info.registerType === 0 && renderCorporationCenter()}
        {info.registerType === 0 && renderCorporationBottom()}
        {info.registerType === 1 && renderPerson()}
      </KeyboardAwareScrollView>
      <View className="box-border w-full px-16 pt-10 pb-16 h-77">
        <SFButton
          type="black"
          size="large"
          disabled={buttonDisabled}
          // className={classNames({ 'bg-D7D7D7! text-white': buttonDisabled })}
          style={buttonDisabled ? { backgroundColor: '#D7D7D7', color: '#fff' } : undefined}
          onClick={handleSubmit}
        >
          提交
        </SFButton>
      </View>

      <SFDatePicker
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
      />
      <ScrollableOptionPanel
        show={optionPopupShow}
        onCancel={onOptionPopupClose}
        title="请选择证件类型"
        list={list.map(item => item.name)}
        onConfirm={handleOptionConfirm}
      />
    </SFLayout>
  );
}
