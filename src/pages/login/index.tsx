import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Checkbox } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCountdown } from 'usehooks-ts';

import request from '@/utils/request';
import SFNavigation from '@/components/SFNavigation';
import SFInput, { ICountdownRef } from '@/components/SFInput';
import SFButton from '@/components/SFButton';
import { navigateBack, navigateTo } from '@/utils/router';
import { validatePhoneNumber } from '@/utils/tools';
import classNames from 'classnames';
import { hoverOpacity, showHoverOpacity } from '@/style/tools';
import { showSuccess } from '@/utils/toast';
import { useUserStore } from '@/store';
import SFLayout from '@/layouts';
import { useGlobalEvent } from '@/libs/openim/useGlobalEvent';

export default function Login() {
  const [phone, setPhone] = useState('');
  // 验证码
  const [code, setCode] = useState('');
  const userStore = useUserStore();
  const { loginIM } = useGlobalEvent();

  const verifyDisabled = useMemo(() => {
    return !phone || !validatePhoneNumber(phone);
  }, [phone]);

  const disabled = useMemo(() => {
    return verifyDisabled || !code;
  }, [verifyDisabled, code]);

  const handleLoginClick = async () => {
    if (disabled) {
      return;
    }
    // login
    await userStore.smsLogin(phone, code);
    await loginIM();
  };

  // 获取验证码
  const handleVerifyCodeClick = useCallback(
    async ({ timer, reset }) => {
      const { err, res } = await request.post('member-service/users/loginVerifyCode', {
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

  const onLeftClick = useCallback(() => {
    const length = Taro.getCurrentPages().length;
    if (length > 1) {
      navigateBack();
    } else {
      Taro.reLaunch({ url: '/pages/purchase/index' });
    }
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        leftIcon: 'close',
        onLeftClick: onLeftClick,
        showLeftIcon: true,
      }}
    >
      <View className="px-16 mt-57">
        <Text className="text-30">欢迎登录</Text>

        <SFInput
          value={phone}
          leftType="text"
          leftText="手机号"
          placeholder="请输入手机号"
          className="mt-92"
          type="number"
          onInput={e => setPhone(e.detail.value)}
        />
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

        <SFButton
          size="large"
          type="primary"
          className="mt-57"
          disabled={disabled}
          onClick={handleLoginClick}
        >
          登录
        </SFButton>
      </View>
      <View className="absolute flex flex-row justify-center w-screen bottom-26">
        <View
          className="text-14 text-2C2A2D"
          onClick={() => navigateTo({ url: '/pages/login/register/index' })}
          {...hoverOpacity}
        >
          立即注册
        </View>
        <View className="w-1 h-16 mx-24 bg-AEAEB2" />
        <View
          className="text-14 text-2C2A2D"
          onClick={() => {
            navigateTo({ url: '/pages/login/question/list/index' });
          }}
          {...hoverOpacity}
        >
          登录遇到问题
        </View>
      </View>
    </SFLayout>
  );
}
