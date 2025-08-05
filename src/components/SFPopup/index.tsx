/*
 * @Author: bruce
 * @Date: 2024-08-15 21:17:29
 * @FilePath: /seek-fish-taro/src/components/SFPopup/index.tsx
 * @Description: 公共弹窗-小程序实现
 */
import React, { useEffect, useState } from 'react';
import { View } from '@tarojs/components';
import classNames from 'classnames';
// import './index.scss';

interface IPopupProps {
  children?: any;
  show: boolean;
  onClose?: any;
  className?: any;
  height?: number;
  top?: number;
}

const SFPopup: React.FC<IPopupProps> = ({
  className,
  height,
  children,
  show = false,
  onClose,
  top,
}) => {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (show) {
      setShowPopup(show);
    } else {
      setTimeout(() => {
        setShowPopup(show);
      }, 300);
    }
  }, [show]);

  if (!showPopup) return null;

  const overflayClass = classNames(
    'sf-popup-overflay',
    show ? 'sf-overflay-enter' : 'sf-overflay-level',
    className,
  );

  const popupStyle: any = {
    position: 'fixed',
    left: 0,
    right: 0,
    top: top || 0,
    height: height ? `${height}px` : '100vh',
    zIndex: 810,
  };

  return (
    <View className={overflayClass} style={popupStyle}>
      <View style={{ height: '100%' }}>{children}</View>
    </View>
  );
};

export default SFPopup;
