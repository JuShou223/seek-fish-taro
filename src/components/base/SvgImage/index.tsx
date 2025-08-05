import { View, Image } from '@tarojs/components';
import type { IGlobalComponent } from '@/types/global';
import React from 'react';
import SvgData from '@/constants/svg';

interface ISvgImageProps extends IGlobalComponent {
  name: string;
  color?: string;
}

const SvgImage: React.FC<ISvgImageProps> = ({ name, color, ...props }) => {
  let svgXml = SvgData[name];
  if (color) {
    // svgXml = svgXml.replace(/fill="currentColor"/, `fill="${color}"`);
    // 替换fill中颜色
    svgXml = svgXml.replace(
      /fill="(#[0-9a-fA-F]{3,8}|currentColor|[a-zA-Z]+)"/g,
      `fill="${color}"`,
    );
    console.log('svgXml', svgXml);
  }

  const svgSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgXml)}`;

  return <Image {...props} src={svgSrc} svg />;
};

export default React.memo(SvgImage);
