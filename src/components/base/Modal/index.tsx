import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import { CommonEvent } from '@tarojs/components/types/common';
import classNames from 'classnames';
import Divider from '@/components/base/Divider';
import { hoverWhite } from '@/style/tools';
import type { IModalProps } from './type';
import './modal.scss';

const Modal: React.FC<IModalProps> = ({
  title,
  content,
  isOpened,
  hideCancel = false,
  onClose,
  onCancel,
  onConfirm,
  cancelText = '取消',
  confirmText = '确认',
  closeOnClickOverlay = true,
  children,
  className,
  style,
  enableClose = true,
}) => {
  const [_isOpened, setIsOpened] = useState(isOpened);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isOpened !== _isOpened) {
      setIsOpened(isOpened);
    }
  }, [isOpened]);

  useEffect(() => {
    if (!_isOpened) {
      onClose?.();
    }
    if (_isOpened) {
      // 打开
      setShowContent(true);
    } else {
      // 关闭
      setTimeout(() => {
        // 延时
        setShowContent(false);
      }, 300);
    }
  }, [_isOpened]);

  const rootClass = classNames(
    'sf-modal flex flex-col justify-center items-center',
    {
      'sf-modal--active': _isOpened,
    },
    className,
  );

  const onOverlayClick = () => {
    if (closeOnClickOverlay) {
      // onClose();
      setIsOpened(false);
    }
  };

  const _onCancel = () => {
    setIsOpened(false);
    onCancel?.();
  };

  const _onConfirm = () => {
    if (enableClose) {
      setIsOpened(false);
    }
    onConfirm?.();
  };

  if (title || content) {
    // 有内容
    return (
      <View onTouchMove={e => e.stopPropagation()} className={rootClass} style={style}>
        <View className="sf-modal__overlay" onClick={onOverlayClick} />
        <View className="flex flex-col items-center bg-white sf-modal__container w-320 rounded-4">
          {title && <Text className="my-16 font-medium text-20 text-2C2A2D">{title}</Text>}
          {content && <Text className="my-16 text-14 text-2C2A2D">{content}</Text>}
          {showContent && children}
          <Divider />
          {confirmText && !hideCancel && (
            <View className="flex flex-row w-full">
              <View
                className="flex flex-row items-center justify-center h-56 bg-white w-160 sf-modal__action_left text-007AFF text-16"
                {...hoverWhite}
                onClick={_onCancel}
              >
                {cancelText}
              </View>
              <View
                {...hoverWhite}
                className="flex flex-row items-center justify-center h-56 font-medium bg-white w-160 text-007AFF text-16"
                onClick={_onConfirm}
              >
                {confirmText}
              </View>
            </View>
          )}
          {confirmText && hideCancel && (
            <View
              {...hoverWhite}
              className="flex flex-row items-center justify-center w-full h-56 font-medium bg-white "
              onClick={_onConfirm}
            >
              <Text className="text-007AFF text-16">{confirmText}</Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  return (
    <View onTouchMove={e => e.stopPropagation()} className={rootClass} style={style}>
      <View className="sf-modal__overlay" onClick={onOverlayClick} />
      {children}
    </View>
  );
};

export default React.memo(Modal);
