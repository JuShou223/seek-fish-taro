import { emit } from '@/libs/eventBus';
import { navigateWithParams } from '@/utils/router';
import { _checkImage, _chooseImage, checkImagePermissionAndroid } from '@/utils/tools';
import { uploadFile } from '@/utils/upload';
import Taro from '@tarojs/taro';
import { openCropper } from 'react-native-image-crop-picker';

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

            const result = await openCropper({
              path: file.path,
              mediaType: 'photo',
              cropperCancelColor: '#FFFFFF',
              cropperCancelText: '取消',
              cropperChooseText: '完成',
              cropperChooseColor: '#FFFFFF',
              freeStyleCropEnabled: true,
            });
            Taro.showLoading({
              title: '上传中...',
            });
            try {
              const { url, id } = await uploadFile(result.path);
              Taro.hideLoading();
              if (type === 'event') {
                // 发送事件
                emit('crop-upload-image', { url, id });
              } else if (type === 'page') {
                // 上传成功后，替换页面为pageUrl, 并传递参数
                navigateWithParams(pageUrl!, { url: encodeURIComponent(url), id });
              }
              resolve();
            } catch (e) {
              Taro.hideLoading();
              reject(e);
            }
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
