import { navigateWithParams } from '@/utils/router';
import { _checkImage, _chooseImage, checkImagePermissionAndroid } from '@/utils/tools';
import Taro from '@tarojs/taro';

/**
 * @description: 裁剪图片并上传
 * @return {*}
 * @param {*} options
 */
export const cropUploadImage = async (options: { type: 'event' | 'page'; pageUrl?: string }) => {
  const { type, pageUrl } = options;

  return new Promise<void>((resolve, reject) => {
    Taro.showActionSheet({
      itemList: ['拍照', '从相册中选择'],
      success: ({ tapIndex }) => {
        setTimeout(async () => {
          try {
            const pass = await checkImagePermissionAndroid(tapIndex);
            if (!pass) {
              reject(new Error('用户拒绝授权'));
              return;
            }

            const files = await _chooseImage(1, tapIndex);
            await _checkImage(files);
            const file = files[0];

            const params: any = {
              src: encodeURIComponent(file.path),
              type,
              pageUrl: encodeURIComponent(pageUrl || ''),
            };

            navigateWithParams('/pages/common/imgcrop/index', params);
            resolve();
          } catch (e) {
            reject(e);
          }
        }, 500);
      },
    }).catch(e => {
      reject(e);
    });
  });
};
