/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/CountDown.tsx
 * @Description: 物流足迹
 */
import React, { useEffect, useState, useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import classNames from 'classnames';

const defaultFormat = 'hh时mm分ss秒';
const CountDown: React.FC<{
  diff: number;
  format?: string;
  className?: any;
  type?: string;
  beforeContent?: string;
  afterContent?: string;
}> = ({
  diff,
  format = defaultFormat,
  className,
  type = 'black',
  beforeContent = '还剩',
  afterContent = '',
}) => {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const addZero = (num: number) => {
    return num >= 10 ? num : `0${num}`;
  };

  const getFormatText = () => {
    if (format === defaultFormat)
      return `${addZero(minutes)}分${addZero(seconds)}秒${afterContent}`;
    return `${beforeContent}${addZero(hours)}:${addZero(minutes)}:${addZero(seconds)}${afterContent}`;
  };

  const timeClassName = classNames(type === 'black' ? 'text-000 text-12' : 'text-white text-12');

  useEffect(() => {
    if (diff <= 0) return;
    let totalSeconds = diff; // 初始设置为 1 小时（3600 秒）的倒计时
    const intervalId = setInterval(() => {
      if (totalSeconds > 0) {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        setHours(h);
        setMinutes(m);
        setSeconds(s);
        totalSeconds--;
      } else {
        clearInterval(intervalId);
      }
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return Boolean(minutes && seconds) && <Text className={timeClassName}>{getFormatText()}</Text>;
};

export default React.memo(CountDown);
