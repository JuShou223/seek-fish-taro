import { shareMiniProgram } from '@/libs/wechat';
import { useShareAppMessage } from '@tarojs/taro';

export const getShareWxImage = (coverUrl?: string) => {
  if (!coverUrl) {
    return ''; // TODO: 默认图片
  }
  let _coverUrl = coverUrl;
  if (coverUrl.includes('?x-oss-process')) {
    const index = coverUrl.indexOf('?x-oss-process');
    _coverUrl = coverUrl.slice(0, index);
  }

  const shareImageUrl =
    _coverUrl + '?x-oss-process=image/resize,w_500,h_400,m_fill,limit_0/quality,q_90/format,jpg';

  return shareImageUrl;
};

export const shareGoodsToWechat = (params: {
  title?: string;
  description?: string;
  coverUrl?: string;
  spuId: string | number;
}) => {
  // coverUrl要通过图片处理为5:4
  const { coverUrl, title = '', description = '', spuId } = params;

  shareMiniProgram({
    coverUrl: getShareWxImage(coverUrl),
    title,
    description,
    path: `/pages/goods/detail/index?id=${spuId}`,
  });
};
