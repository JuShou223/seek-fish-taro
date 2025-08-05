import { ILaunchMiniProgramParams, IShareMiniProgramParams } from '@/libs/wechat/type';

export const initWechatSDK = () => {
  // console.log('🚀 ~ initWechatSDK ~ appId:', appId);
};

export const shareText = (text: string, scene: number) => {};

export const shareMiniProgram = async (params: IShareMiniProgramParams) => {};

export const launchMiniProgram = async (params: ILaunchMiniProgramParams) => {};

export const shareImage = async (src: string, scene: number) => {
  console.log('调用了小程序版本的 shareImage');
};
