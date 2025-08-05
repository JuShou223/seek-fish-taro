import { useState, useMemo, useEffect } from 'react';
import { View, Text, Checkbox } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCountdown } from 'usehooks-ts';

import request from '@/utils/request';
import SFNavigation from '@/components/SFNavigation';
import SFInput from '@/components/SFInput';
import SFButton from '@/components/SFButton';

import './index.scss';

const COUNT_DOWN_TIME = 6;

export default function Login() {
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const disabled = useMemo(() => {
    return !password || !newPassword;
  }, [password, newPassword]);

  // 密码由大字母、数字或符号组成，且需包含其中至少3种类型
  function validatePassword(passwordstr: string) {
    const uppercaseRegex = /[A-Z]/;
    const lowercaseRegex = /[a-z]/;
    const numberRegex = /[0-9]/;
    const symbolRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;

    const types = [
      uppercaseRegex.test(passwordstr),
      lowercaseRegex.test(passwordstr),
      numberRegex.test(passwordstr),
      symbolRegex.test(passwordstr),
    ];

    return types.filter(Boolean).length >= 3;
  }

  const handleLoginClick = () => {
    if (disabled) {
      return;
    }
    if (password !== newPassword) {
      Taro.showToast({ title: '登录密码不一致!', icon: 'error' });
    }

    if (!validatePassword(password)) {
      Taro.showToast({ title: '登录密码不符合要求', icon: 'error' });
    }
  };

  return (
    // <View className="flex flex-col w-screen h-screen bg-page">
    <View className="flex flex-col w-screen h-screen">
      <SFNavigation leftIcon="back" showLeftIcon />
      <View className="px-16 mt-57">
        <View className="flex flex-col">
          <Text className="font-semibold text-black text-20">设置登录密码</Text>
          <Text className="mt-8 text-6A6A6A text-12 mb-28">
            设置密码后，可以使用手机号和密码登录
          </Text>
        </View>

        <SFInput
          value={password}
          placeholder="请输入密码"
          className="mt-28"
          type="number"
          onInput={e => setPassword(e.detail.value)}
        />
        <Text className="my-8 text-6A6A6A text-12">
          密码由数字、字母或符号组成，且需包含其中至少两种类型
        </Text>
        <SFInput
          value={newPassword}
          placeholder="请再一次输入密码"
          type="number"
          onInput={e => setNewPassword(e.detail.value)}
        />

        <SFButton
          size="large"
          type="primary"
          style={{
            backgroundColor: disabled ? '#DADADA' : '#2C2A2D',
            color: disabled ? '#000' : '#fff',
          }}
          className="mt-57"
          disabled={disabled}
          onClick={handleLoginClick}
        >
          确定
        </SFButton>
      </View>
    </View>
  );
}
