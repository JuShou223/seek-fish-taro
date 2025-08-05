import { useState, useMemo, useEffect, useCallback } from 'react';
import { View, Text, Checkbox } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { validatePhoneNumber } from '@/utils/tools';
import request from '@/utils/request';
import SFNavigation from '@/components/SFNavigation';
import SFInput from '@/components/SFInput';
import SFButton from '@/components/SFButton';
import { useUserStore } from '@/store';

import './index.scss';

const phoneNumber = '0571-85805537';

export default function PhoneVerify() {
  const [phone, setPhone] = useState('');
  // 验证码
  const [code, setCode] = useState('');
  const [isVerify, setIsVerify] = useState(false);
  const [pageInfo, setPageInfo] = useState({
    title: '原手机号验证',
    desc: '请输入你的原绑定手机号',
    btnText: '下一步',
  });
  const { params, path }: any = Taro.useRouter();
  const userStore = useUserStore();

  const verifyDisabled = useMemo(() => {
    return !phone || !validatePhoneNumber(phone);
  }, [phone]);

  const disabled = useMemo(() => {
    return verifyDisabled || !code;
  }, [verifyDisabled, code]);

  const handleVerifyClick = async () => {
    if (disabled) return;
    if (!isVerify) {
      await userStore.verifyPhoneNumber(phone, code);
      setIsVerify(true);
      setPageInfo({
        title: '新手机号验证',
        desc: '请输入你的新更换手机号',
        btnText: '确定',
      });
      setPhone('');
      setCode('');
      Taro.showToast({ title: '验证成功!', icon: 'success' });
    } else {
      const { err, res } = await userStore.modifyPhone(phone, code);
      if (!err) {
        Taro.showToast({ title: '修改手机号成功，请重新登录!', icon: 'success' });
        setTimeout(() => {
          userStore.logout();
        }, 1000);
      }
    }
  };

  // 获取验证码
  const handleVerifyCodeClick = useCallback(
    async ({ timer, reset }) => {
      const { err, res } = await request.post('member-service/users/verifyCode', {
        phoneNumber: phone,
      });
      if (!err) {
      } else {
        // 发送失败 回退状态
        timer && clearTimeout(timer);
        reset?.();
      }
    },
    [phone],
  );

  useEffect(() => {
    setPhone(params.mobile);
  }, []);

  return (
    // <View className="flex flex-col w-screen h-screen bg-page">
    <View className="flex flex-col w-screen h-screen">
      <SFNavigation leftIcon="back" showLeftIcon />
      <View className="px-16 mt-57">
        <View className="flex flex-col">
          <Text className="font-semibold text-black text-20">{pageInfo.title}</Text>
          <Text className="mt-8 text-6A6A6A text-12 mb-28">{pageInfo.desc}</Text>
        </View>

        <SFInput
          value={phone}
          leftType="text"
          leftText="手机号"
          placeholder="请输入手机号"
          className="mt-28"
          type="number"
          onInput={e => setPhone(e.detail.value)}
        />
        {isVerify && (
          <SFInput
            value={code}
            leftType="text"
            leftText="验证码"
            className="mt-16"
            type="number"
            rightType="verifyCode"
            rightDisabled={verifyDisabled}
            onRightClick={handleVerifyCodeClick}
            onInput={e => setCode(e.detail.value)}
          />
        )}
        {!isVerify && (
          <SFInput
            value={code}
            leftType="text"
            leftText="验证码"
            className="mt-16"
            type="number"
            rightType="verifyCode"
            rightDisabled={verifyDisabled}
            onRightClick={handleVerifyCodeClick}
            onInput={e => setCode(e.detail.value)}
          />
        )}

        <SFButton
          size="large"
          type="primary"
          style={{
            backgroundColor: disabled ? '#DADADA' : '#2C2A2D',
            color: disabled ? '#000' : '#fff',
          }}
          className="mt-57"
          disabled={disabled}
          onClick={handleVerifyClick}
        >
          {pageInfo.btnText}
        </SFButton>
        {!isVerify && (
          <View className="flex flex-row w-full mt-12">
            <Text className="text-2C2A2D text-12">旧手机号不可用？致电</Text>
            <Text
              className="mx-4 text-007AFF text-12"
              onClick={() => {
                Taro.makePhoneCall({
                  phoneNumber,
                }).catch(e => {
                  Taro.showToast({ title: '拨打电话失败', icon: 'error' });
                });
              }}
            >
              {phoneNumber}
            </Text>
            <Text className="text-2C2A2D text-12">修改手机号</Text>
          </View>
        )}
      </View>
    </View>
  );
}
