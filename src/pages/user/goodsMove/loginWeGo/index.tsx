import React, { useState } from 'react';
import { View, Text, Input } from '@tarojs/components';
import request from '@/utils/request';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';

const LoginWeGo = ({ reload }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const login = () => {
    if (!phone || !password) return;
    request
      .post('goods-service/wgGoodsSpu/syncGoods', {
        username: phone,
        password: password,
      })
      .then(res => {
        if (!res.err) {
          if (res.res) {
            reload();
          }
        }
      });
  };

  return (
    <View className="w-full p-10 box-border">
      <View>
        <Text className="text-14">
          同步第三方软件的商品并全部导入到物鱼。已支持的第三方软件请咨询物鱼官方客服。
        </Text>
      </View>
      <View>
        <Text className="text-14">同步的过程一般比较漫长，请耐心等待</Text>
      </View>
      <View className="my-20 flex flex-col items-center">
        <View>
          <SFImage
            className="w-80"
            src="https://static.wuyushepin.com/static/img/0330-STRv1u.png"
            mode="widthFix"
          />
        </View>
        <View>
          <Text>账号密码登录</Text>
        </View>
      </View>
      <View>
        <View className="mb-6">
          <Text>手机号</Text>
        </View>
        <View style={{ border: '1px solid #ccc', borderRadius: 5, padding: '6px 5px' }}>
          <Input
            placeholder="请输入手机号"
            maxlength={11}
            value={phone}
            onInput={e => {
              setPhone(e.detail.value);
              return e.detail.value;
            }}
          />
        </View>
      </View>
      <View className="mt-20">
        <View className="mb-6">
          <Text>密码</Text>
        </View>
        <View style={{ border: '1px solid #ccc', borderRadius: 5, padding: '6px 5px' }}>
          <Input
            placeholder="请输入密码"
            maxlength={11}
            value={password}
            password
            onInput={e => {
              setPassword(e.detail.value);
              return e.detail.value;
            }}
          />
        </View>
      </View>
      <View className="mt-60">
        <SFButton type="black" disabled={!phone || !password} onClick={login}>
          同步全部商品
        </SFButton>
      </View>
    </View>
  );
};

export default React.memo(LoginWeGo);
