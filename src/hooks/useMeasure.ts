/**
 * 抹平RN与小程序测量节点尺寸的api差异
 */
import Taro from '@tarojs/taro';
import React, { useEffect, useMemo, useState } from 'react';

export const useMeasure = () => {
  const [componentRef, setComponentRef] = useState<any>();
  const [componentSize, setComponentSize] = useState({ x: 0, y: 0, width: 0, height: 0 });

  useEffect(() => {
    if (!componentRef) return;
    if (process.env.TARO_ENV === 'weapp') {
      // 小程序
      const query = Taro.createSelectorQuery();
      query.select('#' + componentRef.id).boundingClientRect((res: any) => {
        if (res) {
          setComponentSize({
            x: res.top,
            y: res.left,
            width: res.width,
            height: res.height,
          });
        }
      });
      query.exec();
    } else {
      setTimeout(() => {
        componentRef?.measure((x, y, width, height) => {
          setComponentSize({ x, y, width, height });
        });
      }, 100);
    }
  }, [componentRef]);

  return {
    setComponentRef,
    componentSize,
  };
};
