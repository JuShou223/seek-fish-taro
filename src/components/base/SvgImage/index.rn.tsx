/*
 * @Date: 2025-07-16 16:47:50
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-05 09:50:12
 * @Description:
 */
import { View, Image } from '@tarojs/components';
import { SvgXml } from 'react-native-svg';
import type { IGlobalComponent } from '@/types/global';
import React from 'react';
import SvgData from '@/constants/svg';

interface ISvgImageProps extends IGlobalComponent {
  // src: string;
  name: string;
  color?: string;
  style?: any;
}

const SvgImage: React.FC<ISvgImageProps> = ({ name, color, ...props }) => {
  let svgXml = SvgData[name];
  if (!svgXml) {
    console.error(`SvgImage: ${name} not found!!`);
    return null;
  }
  if (color) {
    // 25-08-05 09:48:37 徐一鸣 修复只会替换第一个fill颜色的问题
    svgXml = svgXml = svgXml.replace(/fill=".*?"/g, `fill="${color}"`);
  }

  return <SvgXml xml={svgXml} override={props} />;
};

export default React.memo(SvgImage);
