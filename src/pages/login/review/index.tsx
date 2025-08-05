import SFImage from '@/components/SFImage';
import SFLayout from '@/layouts';
import { useUserStore } from '@/store';
import { hoverOpacity } from '@/style/tools';
import request from '@/utils/request';
import { showError } from '@/utils/toast';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import { useState } from 'react';

const WAITING_BG = 'https://static.wuyushepin.com/static/img/0924-xbJzIO.png';
const SUCCESS_BG = 'https://static.wuyushepin.com/static/img/0924-dDk4Qp.png';
const ERROR_BG = 'https://static.wuyushepin.com/static/img/0924-BQ8EQE.png';

export default function LoginReview() {
  const userStore = useUserStore();
  const [showDelete, setShowDelete] = useState(false);
  const [bg, setBg] = useState(WAITING_BG);
  const initData = async () => {
    const result = await userStore.checkApplicationStatus();
    if (result === 'rejected') {
      setShowDelete(true);
      setBg(ERROR_BG);
    } else if (result === 'approved') {
      setBg(SUCCESS_BG);
    } else {
      setBg(WAITING_BG);
    }
  };

  usePullDownRefresh(async () => {
    await initData();
    Taro.stopPullDownRefresh();
  });

  useDidShow(() => {
    initData();
  });

  const deleteAccount = async () => {
    const { err, res } = await request.post('member-service/users/deleteAccount');
    if (!err) {
      userStore.logout();
    }
  };

  const phone = '0571-85805537';
  return (
    <SFLayout className="flex flex-col justify-end items-center">
      <SFImage className="w-298 h-328" src={bg} cdnWidth={298} />
      {!showDelete && (
        <Text className="text-14 text-2C2A2D text-center mx-30 mt-16 mb-170">
          资料提交成功{'\n'}
          预计需要1-3天，请耐心等待审核结果。{'\n'}
          审核结束后，将发送审核结果到您预留的手机号，请确保您的手机可以正常接收短信。
        </Text>
      )}
      {showDelete && (
        <Text className="mt-16 mb-170 mx-30 text-14 text-2C2A2D">
          很遗憾你的信息暂不符合物鱼平台的要求，当前无法开通店铺。{'\n'}
          如有任何疑问，可电话联系 
          <Text
            className="text-14 text-007AFF font-medium"
            onClick={() => {
              Taro.makePhoneCall({
                phoneNumber: phone,
              }).catch(e => {});
            }}
          >
            {phone}
          </Text>
        </Text>
      )}

      <View className="flex flex-row items-center justify-center mb-40">
        {showDelete && (
          <Text
            className="mr-12 w-140 text-center text-14 text-2C2A2D font-medium"
            {...hoverOpacity}
            onClick={deleteAccount}
          >
            放弃账号
          </Text>
        )}
        <Text
          className="w-140 text-center text-14 text-2C2A2D font-medium"
          {...hoverOpacity}
          onClick={() => userStore.logout()}
        >
          退出登录
        </Text>
      </View>
    </SFLayout>
  );
}
