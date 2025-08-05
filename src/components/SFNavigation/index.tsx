import React, { useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import { useAppStore } from '@/store/app';
import { navigateBack } from '@/utils/router';
import { isWeapp } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';
import { showHoverOpacity } from '@/style/tools';

import './index.scss';

interface IRightIcon {
  icon: any;
  key: string;
  className?: string;
}

export interface INavigationProps extends IGlobalComponent {
  leftIcon?: 'back' | 'close' | 'custom';
  leftIconCustom?: any;
  leftIconClassName?: string;
  showLeftIcon?: boolean;
  absolute?: boolean;
  title?: string;
  titleIcon?: string;
  titleIconClassName?: string;
  onTitleIconClick?: () => void;
  bigTitle?: boolean;
  onLeftClick?: () => void;
  showRightIcon?: boolean;
  rightIcons?: IRightIcon[];
  onRightIconClick?: (key: string) => void;
  children?: React.ReactNode;
  rightChildren?: React.ReactNode;
  showBorderBottom?: boolean;
}

const TopMargin = isWeapp ? 0 : 16;

const SFNavigation: React.FC<INavigationProps> = ({
  leftIcon,
  leftIconCustom,
  leftIconClassName,
  showLeftIcon,
  onLeftClick,
  absolute = false,
  title,
  titleIcon,
  titleIconClassName,
  onTitleIconClick,
  bigTitle,
  showRightIcon,
  rightIcons,
  children,
  rightChildren,
  onRightIconClick = (_: string) => {},
  showBorderBottom,
  className,
  style,

  ...props
}) => {
  const { statusBarHeight, navigationHeight, updateStatus } = useAppStore(state => state);

  useEffect(() => {
    const systemInfo = Taro.getSystemInfoSync();
    const height = systemInfo.statusBarHeight || 0;
    if (statusBarHeight !== height) {
      updateStatus({ statusBarHeight: height });
    }

    const navHeight = height + 36 + TopMargin;
    if (navigationHeight !== navHeight) {
      updateStatus({ navigationHeight: navHeight });
    }
  }, []);

  const rootClass = classNames(
    'w-screen',
    absolute
      ? (process.env.TARO_ENV === 'weapp' ? 'fixed' : 'absolute') + ' top-0 right-0 left-0 z-50'
      : 'relative',
    { 'border-b-1px sf-bc-F3F5F7': showBorderBottom },
    className,
  );

  const onLeftClickHandler = () => {
    if (onLeftClick) {
      onLeftClick();
    } else {
      navigateBack();
    }
  };

  const renderLeftBlock = () =>
    showLeftIcon ? (
      <View
        className="flex items-center justify-center w-32 h-32 tap"
        onClick={onLeftClickHandler}
        hoverStyle={{ opacity: 0.7 }}
      >
        {leftIcon === 'close' && <SvgImage name="svg_close" className="w-24 h-24" />}
        {leftIcon === 'back' && <SvgImage name="svg_back" className="w-32 h-32" />}
        {leftIcon === 'custom' && (
          <SvgImage name={leftIconCustom} className={classNames('w-24 h-24', leftIconClassName)} />
        )}
      </View>
    ) : null;

  const renderCenterBlock = () =>
    children
      ? children
      : bigTitle &&
        title && (
          <View
            className={classNames(
              'flex flex-row shrink',
              { grow: !isWeapp, 'pr-10': isWeapp },
              { 'justify-center': !bigTitle },
            )}
          >
            <View className="font-semibold text-black text-24">{title}</View>
          </View>
        );

  const renderRightBlock = () =>
    rightChildren
      ? rightChildren
      : showRightIcon &&
        rightIcons && (
          <View className="flex flex-row items-center">
            {rightIcons.map(({ icon, key, className: _className }, index) => {
              return (
                <View
                  key={key}
                  onClick={() => onRightIconClick(key)}
                  className={classNames('w-20 h-20 mr-12 tap', _className)}
                  hoverStyle={{ opacity: 0.7 }}
                >
                  <SvgImage name={icon} className={classNames('w-20 h-20', _className)} />
                </View>
              );
            })}
          </View>
        );

  const renderAbsoluteTitle = () =>
    !bigTitle &&
    title && (
      <View className="absolute w-screen h-36 bottom-0 left-0 right-0 flex flex-row justify-center items-center z--1">
        <View className="font-semibold text-16 text-2C2A2D">{title}</View>
        {titleIcon && (
          <View
            {...showHoverOpacity(!!onTitleIconClick)}
            onClick={onTitleIconClick}
            className={classNames(titleIconClassName ? titleIconClassName : 'w-16 h-16', 'ml-4')}
          >
            <SvgImage
              name={titleIcon}
              className={classNames(titleIconClassName ? titleIconClassName : 'w-16 h-16')}
            />
          </View>
        )}
      </View>
    );

  if (isWeapp) {
    return (
      <View className={rootClass} style={style}>
        <View
          className="box-border relative z-10 flex flex-row items-center px-16 h-36"
          style={{ marginTop: statusBarHeight }}
        >
          {renderAbsoluteTitle()}
          {renderLeftBlock()}
          {renderCenterBlock()}
          {renderRightBlock()}
        </View>
      </View>
    );
  }

  return (
    <View className={rootClass} style={style}>
      <View
        className="box-border relative z-10 flex flex-row justify-between items-center w-screen px-16 h-36"
        style={{ marginTop: statusBarHeight + TopMargin }}
      >
        {renderAbsoluteTitle()}
        {renderLeftBlock()}
        {renderCenterBlock()}
        {renderRightBlock()}
      </View>
    </View>
  );
};

export default SFNavigation;
