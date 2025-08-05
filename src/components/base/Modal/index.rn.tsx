import React, { useEffect, useRef, useState } from 'react';
import { Modal as NativeModal, Animated } from 'react-native';
import { View, Text, Button, Image } from '@tarojs/components';
import { CommonEvent } from '@tarojs/components/types/common';
import classNames from 'classnames';
import Divider from '@/components/base/Divider';
import { hoverWhite } from '@/style/tools';
import type { IModalProps } from './type';
import './modal.scss';

interface IModalState {
  _isOpened: boolean;
  opacity: Animated.Value;
  enableClose: boolean;
}

const duration = 300;

export default class Modal extends React.Component<IModalProps, IModalState> {
  public static defaultProps: IModalProps;

  public constructor(props: IModalProps) {
    super(props);
    this.state = {
      _isOpened: props.isOpened,
      opacity: new Animated.Value(0),
      enableClose: props.enableClose ?? true,
    };
  }

  // static getDerivedStateFromProps(nextProps: Readonly<IModalProps>, nextContext: any) {}

  public UNSAFE_componentWillReceiveProps(
    nextProps: Readonly<IModalProps>,
    nextContext: any,
  ): void {
    const { isOpened } = nextProps;
    if (isOpened !== this.state._isOpened) {
      this.animateLayout(isOpened);
    }
  }

  private animateLayout(isOpened: boolean, cb?: () => void): void {
    let fromValue;
    let toValue;
    let setStateDelay = 0;
    if (isOpened) {
      fromValue = 0;
      toValue = 1;
    } else {
      setStateDelay = duration;
      fromValue = 1;
      toValue = 0;
    }

    const opacity = new Animated.Value(fromValue);

    this.setState(
      {
        opacity,
      },
      () => {
        setTimeout(() => {
          this.setState(
            {
              _isOpened: isOpened,
            },
            () => {
              cb && cb();
            },
          );
        }, setStateDelay);

        Animated.timing(this.state.opacity, {
          toValue,
          duration,
          useNativeDriver: true,
        }).start();
      },
    );
  }

  private close = (): void => {
    this.animateLayout(false, this.handleClose);
  };

  private handleClose = (): void => {
    this.props.onClose?.();
  };

  private handleCancel = (): void => {
    this.close();
    this.props.onCancel?.();
  };

  private handleConfirm = (): void => {
    if (this.state.enableClose) {
      this.close();
    }
    this.props.onConfirm?.();
  };

  private handleClickOverlay = (): void => {
    if (this.props.closeOnClickOverlay) {
      this.setState(
        {
          _isOpened: false,
        },
        this.handleClose,
      );
    }
  };

  render(): React.ReactNode {
    const { _isOpened, opacity } = this.state;
    const { title, content, children, cancelText, confirmText } = this.props;
    const rootClass = classNames(
      'absolute top-0 left-0 right-0 bottom-0 z-810',
      'flex flex-col justify-center items-center',
    );

    if (title || content) {
      return (
        <NativeModal
          animationType="fade"
          transparent
          visible={_isOpened}
          onRequestClose={this.close.bind(this)}
        >
          <Animated.View
            // @ts-ignore
            className={rootClass}
            style={{ opacity }}
          >
            <View
              className="absolute top-0 left-0 right-0 bottom-0 bg-00000066"
              onClick={this.handleClickOverlay}
            />
            <View className="w-320 rounded-4 bg-white flex flex-col items-center">
              {title && <Text className="text-20 text-2C2A2D font-medium my-16">{title}</Text>}
              {content && <Text className="text-14 text-2C2A2D my-16">{content}</Text>}
              {children}
              <Divider />
              <View className="w-full flex flex-row">
                <View
                  className="w-160 h-56 bg-white sf-modal__action_left flex flex-row justify-center items-center text-BDBDBD text-16"
                  {...hoverWhite}
                  onClick={this.handleCancel}
                >
                  {cancelText}
                </View>
                <View
                  {...hoverWhite}
                  className="w-160 h-56 bg-white flex flex-row justify-center items-center text-007AFF text-16 font-medium"
                  onClick={this.handleConfirm}
                >
                  {confirmText}
                </View>
              </View>
            </View>
          </Animated.View>
        </NativeModal>
      );
    }
    return (
      <NativeModal
        animationType="fade"
        transparent
        visible={_isOpened}
        onRequestClose={this.close.bind(this)}
      >
        <Animated.View
          // @ts-ignore
          className={rootClass}
          style={{ opacity }}
        >
          <View
            className="absolute top-0 left-0 right-0 bottom-0 bg-00000066"
            onClick={this.handleClickOverlay}
          />
          {children}
        </Animated.View>
      </NativeModal>
    );
  }
}

Modal.defaultProps = {
  isOpened: false,
  cancelText: '取消',
  confirmText: '确认',
  closeOnClickOverlay: true,
};
