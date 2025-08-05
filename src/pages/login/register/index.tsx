import { useState, useMemo, useCallback } from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCountdown } from 'usehooks-ts';

import request from '@/utils/request';
import SFNavigation from '@/components/SFNavigation';
import SFInput from '@/components/SFInput';
import SFButton from '@/components/SFButton';
import SFTopKey from '@/components/SFTopKey';
import SFUploader, { IUploaderFile } from '@/components/SFUploader';
import Checkbox from '@/components/base/Checkbox';

import RegisterBG from '@/assets/images/register-bg.jpg';

import StepIndicator from '@/pages/login/register/components/StepIndicator';
import { showError, showSuccess } from '@/utils/toast';
import { validatePhoneNumber } from '@/utils/tools';
import { useUserStore } from '@/store';
import FloatLayout from '@/components/base/FloatLayout';
import { hoverOpacity } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import SFToast from '@/components/base/Toast';
import { jumpToPrivacyPolicy } from '@/utils/jump';
import SFImage from '@/components/SFImage';

import SvgImage from '@/components/base/SvgImage';

const COUNT_DOWN_TIME = 60;

export default function Register() {
  const [checked, setChecked] = useState(false);
  const [phone, setPhone] = useState('');
  // 验证码
  const [code, setCode] = useState('');
  const [currentStep, setCurrentStep] = useState(0);

  // 店铺名称
  const [companyName, setCompanyName] = useState('');

  // 邀请人
  const [inviteCode, setInviteCode] = useState('');
  // 统一社会信用代码
  // const [businessLicenseNumber, setBusinessLicenseNumber] = useState('');
  // 营业执照
  const [businessLicense, setBusinessLicense] = useState(0);

  const [showDemoPanel, setShowDemoPanel] = useState(false);

  const userStore = useUserStore();

  const verifyDisabled = useMemo(() => {
    return !phone || !validatePhoneNumber(phone);
  }, [phone]);

  const disabled = useMemo(() => {
    if (currentStep === 0) {
      return verifyDisabled || !code || !checked;
    }
    return true;
  }, [phone, code, checked, currentStep]);

  const step2Disabled = useMemo(() => {
    return !companyName || !businessLicense;
  }, [companyName, businessLicense]);

  const handleRegisterClick = async () => {
    if (disabled) {
      return;
    }
    // login
    const { err, res } = await userStore.register(phone, code);
    if (res) {
      // 下一步
      setCurrentStep(1);
    }
  };

  // 获取验证码
  const handleVerifyCodeClick = useCallback(
    async ({ timer, reset }) => {
      const { err, res } = await request.post('member-service/users/verifyCode', {
        phoneNumber: phone,
      });
      if (!err) {
        // showSuccess('发送成功');
      } else {
        // 发送失败 回退状态
        timer && clearTimeout(timer);
        reset?.();
      }
    },
    [phone],
  );

  const handleCompleteClick = () => {
    if (step2Disabled) {
      return;
    }
    // if (businessLicenseNumber) {
    //   // 填写了 统一社会信用代码
    //   // 校验格式 18位字母+数字组合
    //   if (!/^[a-zA-Z0-9]{18}$/.test(businessLicenseNumber)) {
    //     showError('请输入正确的统一社会信用代码');
    //     return;
    //   }
    // }

    // 完成
    Taro.showModal({
      title: '提示',
      content: '提交后，审核结束前无法修改信息。\n审核时间预计需要1-3天', // 内容
      confirmText: '提交',
      confirmColor: '#007AFF',
      cancelText: '放弃',
      success(result) {
        if (result.confirm) {
          saveSellerInfo();
        }
      },
    });
  };

  const saveSellerInfo = async () => {
    const body: Record<string, any> = {
      storeName: companyName,
      // businessLicenseNumber: businessLicenseNumber,
      invitationCode: inviteCode,
    };
    if (businessLicense) {
      body.businessLicenseImages = [businessLicense];
    }
    const { err, res } = await request.post(
      'member-service/sellerInfo/add',
      { sellerInfo: body },
      { header: { token: userStore.registerInfo?.accessToken } },
    );
    console.log('🚀 ~ saveSellerInfo ~ res:', res);
    if (!err) {
      // 设置用户状态为待审核
      userStore.updateUserInfo({
        ...userStore.registerInfo!,
        applicationStatus: 'pending',
      });

      Taro.reLaunch({ url: '/pages/login/review/index' });
    }
  };

  const handleUpload = (list: IUploaderFile[]) => {
    const file = list[0];
    setBusinessLicense(file?.id || 0);
  };

  const renderRegisterForm = () => {
    const globalKey = 'step0';
    return [
      <Text key={`${globalKey}-1`} className="font-semibold text-2C2A2D text-24 ">
        手机号码
      </Text>,
      <SFInput
        key={`${globalKey}-2`}
        value={phone}
        leftType="text"
        leftText="手机号"
        className="mt-16"
        type="number"
        onInput={e => setPhone(e.detail.value)}
      />,
      <SFInput
        key={`${globalKey}-3`}
        value={code}
        leftType="text"
        leftText="验证码"
        className="mt-16"
        type="number"
        rightType="verifyCode"
        rightDisabled={verifyDisabled}
        onRightClick={handleVerifyCodeClick}
        onInput={e => setCode(e.detail.value)}
      />,
      <View className="flex flex-row items-center mt-17" key={`${globalKey}-4`}>
        <Checkbox className="mr-7" type="gray" checked={checked} onChange={setChecked} />
        <Text>
          阅读并同意
          <Text
            className="text-F8BF82"
            onClick={() =>
              navigateTo({
                url: '/pages/user/settings/article/useragreement/index',
                needLogin: false,
              })
            }
          >
            《用户协议》
          </Text>
          和
          <Text className="text-F8BF82" onClick={jumpToPrivacyPolicy}>
            《隐私政策》
          </Text>
        </Text>
      </View>,
      <SFButton
        size="large"
        key={`${globalKey}-5`}
        type="primary"
        width="auto"
        className="absolute bottom-80 left-10 right-10 "
        disabled={disabled}
        onClick={handleRegisterClick}
      >
        下一步
      </SFButton>,
    ];
  };
  const systemInfo = Taro.getSystemInfoSync();

  const scrollContainerHeight = systemInfo.windowHeight - 262 - 48;

  const renderCompanyInfo = () => {
    const globalKey = 'step1';
    return (
      <ScrollView
        className="flex flex-col"
        scrollY
        style={{ height: scrollContainerHeight }}
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <Text key={`${globalKey}-1`} className="font-semibold text-2C2A2D text-24 ">
          企业资料
        </Text>
        <SFTopKey key={`${globalKey}-2`} className="mt-16" text="店铺名称" required>
          <SFInput
            value={companyName}
            type="text"
            placeholder="请填写"
            onInput={e => setCompanyName(e.detail.value)}
          />
        </SFTopKey>
        <SFTopKey key={`${globalKey}-3`} className="mt-16" text="邀请人">
          <SFInput
            value={inviteCode}
            placeholder="请填写推荐人姓名或邀请人"
            type="text"
            onInput={e => setInviteCode(e.detail.value)}
          />
        </SFTopKey>
        {/* <SFTopKey key={`${globalKey}-4`} className="mt-16" text="统一社会信用代码" required>
          <SFInput
            value={businessLicenseNumber}
            placeholder="请填写"
            type="text"
            onInput={e => setBusinessLicenseNumber(e.detail.value)}
          />
        </SFTopKey> */}
        <SFTopKey key={`${globalKey}-5`} className="mt-16" text="营业执照" required>
          <SFUploader sizeLimit={30 * 1024 * 1024} onUploaded={handleUpload} />
          <View
            className="flex flex-row items-center mt-12"
            {...hoverOpacity}
            onClick={() => setShowDemoPanel(true)}
          >
            <Text className="mr-4 text-12 text-6A6A6A">示例</Text>
            <SvgImage name="svg_login_question" className="w-12 h-12" />
          </View>
          <View className="mt-5 text-12 text-6A6A6A">
            支持jpg，jpeg，png，pdf格式。文件大小不能超过30M。
          </View>
        </SFTopKey>
        <SFButton
          size="large"
          key={`${globalKey}-6`}
          type="primary"
          className="mt-16"
          disabled={step2Disabled}
          onClick={handleCompleteClick}
        >
          完成
        </SFButton>
        <View className="h-80" />
      </ScrollView>
    );
  };

  const renderComplete = () => {
    return (
      <View className="flex flex-col items-center">
        <Text>资料提交成功</Text>
        <Text>预计需要1-3天，请耐心等待审核结果。</Text>
        <Text className="text-center">
          审核结束后，将发送审核结果到您预留的手机号，请确保您的手机可以正常接收短信。
        </Text>
      </View>
    );
  };

  return (
    // <View className="flex flex-col w-screen h-screen bg-page">
    <View className="flex flex-col w-screen h-screen">
      <Image
        className="absolute top-0 bottom-0 left-0 right-0 w-screen h-screen"
        style={{ zIndex: -1 }}
        src={RegisterBG}
      />
      <SFNavigation showLeftIcon leftIcon="close" />
      <View className="flex flex-col mt-20 grow shrink">
        <Text className="font-medium text-40 ml-15">欢迎加入物鱼</Text>
        <View className="mt-10 ml-19 w-189 h-14">
          <SvgImage name="svg_register-text" className="w-189 h-14" />
        </View>

        <StepIndicator
          currentStep={currentStep}
          list={['注册账号', '完善信息', '提交审核']}
          className="mx-20 mt-25"
        />

        {/* 容器 */}
        <View className="box-border relative flex flex-col px-10 py-24 mx-10 bg-FFFFFF w-355 grow shrink mt-14 rounded-t-10 fish-shadow">
          {currentStep === 0 && renderRegisterForm()}
          {currentStep === 1 && renderCompanyInfo()}
          {currentStep === 2 && renderComplete()}
        </View>
      </View>
      {currentStep === 1 && (
        <FloatLayout
          isOpened={showDemoPanel}
          onClose={() => setShowDemoPanel(false)}
          showCloseIcon={false}
        >
          <View className="box-border flex flex-col items-center w-full bg-white h-538 pt-94">
            <SFImage
              className="w-293 h-198"
              src="https://static.wuyushepin.com/static/img/1014-hWlNYl.png"
              cdnWidth={293}
            />
            <Text className="mt-20 text-14 text-2C2A2D mx-28">
              请参考图示提供营业执照，确保证件内容文字清晰可见，证件本身无残缺
            </Text>
          </View>
        </FloatLayout>
      )}
      <SFToast />
    </View>
  );
}
