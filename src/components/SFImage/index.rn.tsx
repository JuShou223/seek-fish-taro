import { IGlobalComponent } from '@/types/global';
import CDNImageForSize from '@/utils/cdnImage';
import { Image, ImageProps, View } from '@tarojs/components';
import React, { useMemo } from 'react';
import FastImage from 'react-native-fast-image';

interface ISFImage extends IGlobalComponent {
  disableCDN?: boolean;
  cdnWidth?: number;
  cdnHeight?: number;
  src?: string;
  // scaleToFill	缩放模式，不保持纵横比缩放图片，使图片的宽高完全拉伸至填满 image 元素
  // aspectFit	缩放模式，保持纵横比缩放图片，使图片的长边能完全显示出来。也就是说，可以完整地将图片显示出来。
  // aspectFill	缩放模式，保持纵横比缩放图片，只保证图片的短边能完全显示出来。也就是说，图片通常只在水平或垂直方向是完整的，另一个方向将会发生截取。
  // widthFix	缩放模式，宽度不变，高度自动变化，保持原图宽高比不变
  mode?: 'scaleToFill' | 'aspectFit' | 'aspectFill' | 'widthFix';
  quality?: number; // 质量 默认90
  onLoad?: (res: any) => void;
}

const SFImage: React.FC<ISFImage> = ({
  className,
  style,
  src,
  disableCDN,
  cdnWidth,
  cdnHeight,
  mode = 'aspectFill',
  quality = 90,
  onLoad,
  ...otherProps
}) => {
  const cdnImageUrl = useMemo(() => {
    if (disableCDN) {
      return src || '';
    }
    if (!src) {
      return '';
    }
    if (typeof src !== 'string') {
      return src;
    }
    if (!(src.startsWith('http://') || src.startsWith('https://'))) {
      return src;
    }

    return CDNImageForSize({
      url: src,
      pxWidth: cdnWidth,
      pxHeight: cdnHeight,
      quality,
    });
  }, [src, cdnWidth, cdnHeight, quality]);

  if (!cdnImageUrl) {
    return <View className={className} style={style} {...otherProps} />;
  }

  return (
    <Image
      lazyLoad
      className={className}
      style={style}
      {...otherProps}
      src={cdnImageUrl}
      webp
      mode={mode}
      onLoad={onLoad}
    />
  );
};

export default React.memo(SFImage);
