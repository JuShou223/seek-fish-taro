/*
 * @Author: bruce
 * @Date: 2024-08-15 21:17:29
 * @FilePath: /seek-fish-taro/src/components/SFPopup/index.tsx
 * @Description: 公共弹窗
 */
import React, { useEffect, useState } from 'react';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import Taro from '@tarojs/taro';
// import './index.scss';
import { Modal as NativeModal } from 'react-native';
import { useAppStore } from '@/store/app';
import { isIOS } from '@/utils/platform';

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
  // 手机可视的宽高
  const [screenHeight, setScreenHeight] = useState(0);

  const { statusBarHeight, navigationHeight, updateStatus } = useAppStore(state => state);

  useEffect(() => {
    const { windowHeight } = Taro.getSystemInfoSync();
    setScreenHeight(windowHeight);
  }, []);

  // 全屏弹窗

  const overflayClass = classNames(
    'absolute top-0 left-0 right-0 bottom-0 z-810',
    show ? 'sf-overflay-enter' : 'sf-overflay-level',
  );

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

  return (
    <NativeModal animationType="fade" transparent visible={showPopup} onRequestClose={onClose}>
      <View
        className={overflayClass}
        style={{ height: screenHeight, paddingTop: isIOS() ? statusBarHeight : 0 }}
        onClick={onClose}
      >
        <View style={{ height: '100%' }}>{children}</View>
      </View>
    </NativeModal>
  );
};

export default SFPopup;
