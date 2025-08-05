import ImageCropper from '@/components/base/ImageCropper';
import SFButton from '@/components/SFButton';
import SFLayout from '@/layouts';
import { emit } from '@/libs/eventBus';
import { navigateBack, navigateWithParams } from '@/utils/router';
import { uploadFile } from '@/utils/upload';
import { View } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState } from 'react';

export default function ImgCrop() {
  // const [src, setSrc] = useState<string>();
  const params = useRouter().params;
  const src = decodeURIComponent(params?.src || '');
  const pageUrl = decodeURIComponent(params?.pageUrl || '');
  const type = params?.type || '';

  const handleTapCut = (res: any) => {
    //图片预览
    Taro.previewImage({
      current: res.url, // 当前显示图片的http链接
      urls: [res.url], // 需要预览的图片http链接列表
    });
  };

  const handleTapDone = async (res: any) => {
    console.log('🚀 ~ ImgCrop ~ handleTapDone ~ res:', res);
    // 先上传
    Taro.showLoading();
    const { url, id } = await uploadFile(res.url);
    Taro.hideLoading();
    if (type === 'event') {
      // 发送事件
      emit('crop-upload-image', { url, id });
      // 上传成功后，返回上一级
      navigateBack();
    } else if (type === 'page') {
      // 上传成功后，替换页面为pageUrl, 并传递参数
      navigateWithParams(pageUrl, { url: encodeURIComponent(url), id }, { type: 'redirectTo' });
    }
  };

  const handleTapCancel = () => {
    navigateBack();
  };

  return (
    <SFLayout bgClass="bg-black">
      {src && (
        <ImageCropper
          imgSrc={src}
          onTapCut={handleTapCut}
          onTapDone={handleTapDone}
          onTapCancel={handleTapCancel}
        />
      )}
    </SFLayout>
  );
}
