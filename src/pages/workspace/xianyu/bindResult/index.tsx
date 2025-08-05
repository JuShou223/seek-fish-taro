import SFLayout from '@/layouts';
import { Text, View, Button } from '@tarojs/components';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { navigateTo, switchTab } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import request from '@/utils/request';
import { TaroStorageSync } from '@/libs/taroStorage';

export default function XianYuBind() {
  const { params } = Taro.useRouter();
  const [bindSuccess, setBindSuccess] = useState('1');
  const [errorText, setErrorText] = useState('');

  const backToWorkspace = () => {
    switchTab({
      url: '/pages/workspace/index',
    });
  };

  const backToBind = () => {
    Taro.reLaunch({ url: '/pages/workspace/xianyu/bind/index' });
  };

  const toXianyuStore = () => {
    Taro.reLaunch({ url: '/pages/workspace/xianyu/store/index' });
  };

  const init = async () => {
    const { code } = params;
    if (!code) {
      setErrorText('未获取到闲鱼授权码');
      setBindSuccess('0');
      return false;
    }
    const xianYuShopName = TaroStorageSync.getItem('xianYuShopName');
    if (!xianYuShopName) {
      setErrorText('未获取到店铺名');
      setBindSuccess('0');
      return false;
    }
    const { err, res } = await request.post('member-service/authorize/bindXianYuStore', {
      sellerInfo: {
        xianYuShopName,
        xianYuAccessCode: code,
      },
    });
    if (!err && res) {
      setBindSuccess('1');
    } else {
      setErrorText('绑定失败: ' + err?.msg);
      setBindSuccess('0');
      return false;
    }
  };

  useEffect(() => {
    init();
  }, []);

  return (
    <SFLayout
      navigationOptions={{
        title: '账号绑定',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      {bindSuccess &&
        (bindSuccess === '1' ? (
          <View className="h-full flex flex-col items-center pt-120">
            <SvgImage name="svg_bind_success" className="w-56 h-56" />
            <View className="mt-12">
              <Text className="text-16">恭喜你，绑定成功！</Text>
            </View>
            <View className="text-center mt-12 w-200">
              <Text className="text-14 text-2C2A2D font-normal text-center">
                请选择去商品库中创建新商品或将已有的商品发布到闲鱼
              </Text>
            </View>
            <View className="flex flex-row gap-10 mt-60">
              <View
                className="w-128 h-36 bg-FFFFFF mt-20 flex items-center justify-center border border-2C2A2D border-solid rounded-4"
                onClick={toXianyuStore}
              >
                <Text className="text-2C2A2D text-16">去商品库创建</Text>
              </View>
              <View
                className="w-128 h-36 bg-2C2A2D mt-20 flex items-center justify-center rounded-4"
                onClick={toXianyuStore}
              >
                <Text className="text-white text-16">发布商品</Text>
              </View>
            </View>
          </View>
        ) : (
          <View className="h-full flex flex-col items-center pt-120">
            <SvgImage name="svg_bind_error" className="w-56 h-56" />
            <View className="mt-12">
              <Text className="text-16">绑定失败</Text>
            </View>
            <View className="text-center mt-12 w-200">
              <Text className="text-14 text-2C2A2D font-normal text-center">
                {errorText || '未知错误'}
              </Text>
            </View>
            <View className="flex flex-row gap-10 mt-60">
              <View
                className="w-128 h-36 bg-FFFFFF mt-20 flex items-center justify-center border border-2C2A2D border-solid rounded-4"
                onClick={backToBind}
              >
                <Text className="text-2C2A2D text-16">重新绑定账号</Text>
              </View>
              <View
                className="w-128 h-36 bg-2C2A2D mt-20 flex items-center justify-center rounded-4"
                onClick={backToWorkspace}
              >
                <Text className="text-white text-16">放弃绑定</Text>
              </View>
            </View>
          </View>
        ))}
    </SFLayout>
  );
}
