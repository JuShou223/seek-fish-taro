import { ILaunchMiniProgramParams, IShareMiniProgramParams } from '@/libs/wechat/type';
import { envStore } from '@/store';
import {
  registerApp,
  shareText as _shareText,
  shareMiniProgram as _shareMiniProgram,
  launchMiniProgram as _launchMiniProgram,
  NativeWechatConstants,
  LaunchMiniProgramResponse,
  shareImage as _shareImage,
} from 'native-wechat';

// 0 release ，1 test, 2 preview
const getMiniProgramType = () => {
  const env = envStore.getState().currentEnv;
  return env !== 'prod'
    ? NativeWechatConstants.WXMiniProgramTypePreview
    : NativeWechatConstants.WXMiniProgramTypeRelease;
};

export const initWechatSDK = () => {
  const result = registerApp({
    // 微信开放平台的应用ID
    appid: 'wx128d7f3c05007c68',
    log: true,
    universalLink: 'https://static.wuyushepin.com/app/',
  });
  console.log('🚀 ~ initWechatSDK ~ result:', result);
};

export const shareText = async (text: string, scene = 0) => {
  try {
    const result = await _shareText({
      text,
      scene,
    });
    console.log('🚀 ~ shareText ~ result:', result);
  } catch (e) {
    console.log('🚀 ~ shareText ~ e:', e);
  }
};

export const shareImage = async (src: string, scene = 0) => {
  try {
    console.log('调用了原生版本的 shareImage');
    console.log('要分享的图片链接');
    console.log(src);
    const result = await _shareImage({
      src,
      scene,
    });
    console.log('🚀 ~ shareImage ~ result:', result);
  } catch (e) {
    console.log('🚀 ~ shareImage ~ e:', e);
  }
};

export const shareMiniProgram = async (params: IShareMiniProgramParams) => {
  const { coverUrl, title, description, path } = params;

  const options = {
    userName: 'gh_2fca9e297a77',
    path,
    miniProgramType: getMiniProgramType(),
    webpageUrl: 'https://static.wuyushepin.com/app/open', //  TODO: 替换
    coverUrl,
    title,
    description,
    withShareTicket: false,
    scene: 0,
  };
  console.log('🚀 ~ options:', options);

  const result = await _shareMiniProgram(options);
  console.log('🚀 ~ share miniprogram:', result);
};

export const launchMiniProgram = async (params: ILaunchMiniProgramParams) => {
  const { path, onNavBack } = params;
  const options = {
    userName: 'gh_2fca9e297a77',
    path,
    miniProgramType: getMiniProgramType(),
    onNavBack: (res: LaunchMiniProgramResponse) => {
      onNavBack?.(res);
    },
  };

  const result = await _launchMiniProgram(options);
  console.log('🚀 ~ launchMiniProgram ~ result:', result);
};
