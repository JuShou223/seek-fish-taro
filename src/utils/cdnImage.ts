import { px2pix } from '@/utils/screen';

interface ICDNImageOptions {
  url: string;
  pxWidth?: number;
  pxHeight?: number;
  cut?: boolean;
  quality?: number;
  format?: 'webp' | 'png' | 'jpg';
  interlace?: 0 | 1;
  replace?: boolean;
}

/**
 *  获取缩略图,根据视觉稿 px 尺寸自动转换
 * @param {string} url 阿里云oss图片链接
 * @param {number} pxWidth 视觉稿上标明的px高度值
 * @param {number} pxHeight 视觉稿上标明的px宽度值
 * @param {boolean} [cut=false] 是否裁剪，true时需要指定宽高
 * @param {number} [quality=90] 质量 默认90
 * @param {string} [format='webp'] webp|jpg|png 指定图片格式，大多数情况使用webp即可
 * @param {number} [interlace=1] 渐进显示，当格式为jpg时有效
 * @param {boolean} [replace=true] 当图片链接上已拼接裁图参数时是否替换
 */
export const CDNImageForSize = (options: ICDNImageOptions) => {
  const {
    url,
    pxWidth,
    pxHeight,
    cut = false,
    quality = 90,
    format = 'webp',
    interlace = 1,
    replace = true,
  } = options;
  if (!url) {
    // return PLACE_HOLDER;
    return '';
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return url;
  }

  if (!url.includes('wuyushepin.com')) {
    return url;
  }

  const index = url.indexOf('x-oss-process');
  let resultUrl = url;
  if (index >= 0) {
    if (!replace) {
      return url;
    }
    resultUrl = url.substring(0, index - 1);
  }

  const width = px2pix(pxWidth);
  const height = px2pix(pxHeight);

  const partsArr: unknown[] = [];

  const resizeParts: string[] = [];

  if (width > 0 && width < 4096) {
    resizeParts.push(`w_${width}`);
  }
  if (height > 0 && height < 4096) {
    resizeParts.push(`h_${height}`);
  }

  if (resizeParts.length > 0) {
    // return url

    resizeParts.unshift('resize');
    if (cut) {
      resizeParts.push('m_fill');
    } else {
      resizeParts.push('m_mfit');
    }
    resizeParts.push('limit_1'); // 大小超出不处理

    partsArr.push(resizeParts);
  }

  const queryIdx = resultUrl.indexOf('?');
  let queryString = '';
  if (queryIdx > 0) {
    queryString = `&${resultUrl.substring(queryIdx + 1)}`;
    resultUrl = resultUrl.substring(0, queryIdx);
  }

  if (quality) {
    partsArr.push(['quality', `q_${quality}`]);
  }
  if (format === 'jpg' || (!format && resultUrl.endsWith('.jpg'))) {
    partsArr.push(['interlace', interlace]); // 渐进显示 仅jpg生效
  }

  if (format && !resultUrl.endsWith('.gif')) {
    if (format === 'webp') {
      // if (WebpInfo.checkSupport()) {
      partsArr.push(['format', format]);
      // }
    } else {
      partsArr.push(['format', format]);
    }
  }
  if (partsArr?.length > 0) {
    const result = `${resultUrl}?x-oss-process=image${partsArr
      .map(parts => (parts as string[]).reduce((total, part) => `${total},${part}`))
      .reduce((total, part) => `${total}/${part}`, '')}${queryString}`;
    return result;
  }
  return url;
};

export default CDNImageForSize;
