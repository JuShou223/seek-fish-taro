import SFButton from '@/components/SFButton';
import SFLayout from '@/layouts';
import { useEventBus } from '@/libs/eventBus';
import { callGoofishOAuth } from '@/libs/goofish';
import { envStore, useUserStore } from '@/store';
import { isWeapp } from '@/utils/platform';
import { cropUploadImage } from '@/utils/platform/crop';
import { showSuccess } from '@/utils/toast';
import { chooseImageAndUpload } from '@/utils/tools';
import { View } from '@tarojs/components';
import Taro from '@tarojs/taro';

export default function Debug() {
  const currentEnv = envStore.getState().currentEnv;

  useEventBus('crop-upload-image', ({ url }) => {
    console.log('🚀 ~ useEventBus ~ url:', url);
  });

  const changeEnv = (env: 'test' | 'pre' | 'prod') => {
    if (env === currentEnv) {
      return;
    }
    useUserStore.setState({
      userInfo: undefined,
      registerInfo: undefined,
      username: '',
      userid: -1,
      sellerId: -1,
      accessToken: '',
      imUserToken: '',
      websocketStatus: 1,
    });

    envStore.getState().changeEnv(env);
    showSuccess('切换成功, 重启APP生效');

    if (isWeapp) Taro.exitMiniProgram();
  };

  const callXianyu = () => {
    callGoofishOAuth();
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '调试工具',
        leftIcon: 'close',
        // onLeftClick: onLeftClick,
        showLeftIcon: true,
      }}
    >
      <View className="flex flex-col w-full h-full justify-center items-center">
        <SFButton
          disabled={currentEnv === 'test'}
          type="black"
          useWxButton
          onClick={() => {
            changeEnv('test');
          }}
        >
          测试环境
        </SFButton>
        <SFButton
          className="mt-20"
          disabled={currentEnv === 'prod'}
          useWxButton
          type="black"
          onClick={() => {
            changeEnv('prod');
          }}
        >
          线上环境
        </SFButton>
        <SFButton
          className="mt-20"
          type="black"
          onClick={() => {
            // changeEnv('prod');
            callXianyu();
          }}
        >
          测试闲鱼
        </SFButton>
        <SFButton
          className="mt-20"
          type="black"
          onClick={() => {
            // cropUploadImage({ type: 'page', pageUrl: '/pages/goods/create/similarity/index' });
            chooseImageAndUpload();
          }}
        >
          测试图片选择
        </SFButton>
      </View>
    </SFLayout>
  );
}
