import React, { useEffect, useRef } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import { Modal, Animated, Dimensions } from 'react-native';
import classNames from 'classnames';
import { IFloatLayoutProps, IGradientConfig } from '@/components/base/FloatLayout/type';
import SvgImage from '@/components/base/SvgImage';
import SvgComponent, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
} from 'react-native-svg';
// import { handleTouchScroll } from '@/utils';

const FloatLayout: React.FC<IFloatLayoutProps> = ({
  duration = 300,
  isOpened: _isOpened,
  onClose,
  className,
  height = 560,
  showCloseIcon = true,
  style,
  children,
  panelStyle = {},
  gradientConfig,
}) => {
  const isFirstEffect = useRef(true);
  const isFirstTranslateYEffect = useRef(true);
  const setStateDelay = useRef(0);
  const animating = useRef(false);
  const nextOpened = useRef(false);
  const toValue = useRef(0);
  const [isOpened, setIsOpened] = React.useState(_isOpened);
  const [translateY, setTranslateY] = React.useState(new Animated.Value(0));
  const [opacity, setOpacity] = React.useState(new Animated.Value(0));

  useEffect(() => {
    if (_isOpened !== isOpened) {
      animateLayout(_isOpened);
    }
  }, [_isOpened]);

  useEffect(() => {
    if (isFirstTranslateYEffect.current) {
      isFirstTranslateYEffect.current = false;
      return;
    }

    Animated.timing(opacity, {
      toValue: toValue.current === 0 ? 1 : 0,
      duration,
      useNativeDriver: true,
    }).start(() => {});

    Animated.timing(translateY, {
      toValue: toValue.current,
      duration,
      useNativeDriver: true,
    }).start(() => {
      animating.current = false;
    });

    setTimeout(() => {
      setIsOpened(nextOpened.current);
    }, setStateDelay.current);
  }, [translateY, opacity]);

  useEffect(() => {
    if (isFirstEffect.current) {
      isFirstEffect.current = false;
      return;
    }
    if (!isOpened) {
      onClose?.();
    }
  }, [isOpened]);

  const animateLayout = (open: boolean, cb?: () => void) => {
    if (animating.current) {
      return;
    }
    animating.current = true;
    nextOpened.current = open;
    let fromValue;
    setStateDelay.current = 0;
    if (open) {
      fromValue = Dimensions.get('window').height;
      toValue.current = 0;
    } else {
      setStateDelay.current = duration;
      fromValue = 0;
      toValue.current = Dimensions.get('window').height;
    }

    setTranslateY(new Animated.Value(fromValue));
    setOpacity(new Animated.Value(fromValue === 0 ? 1 : 0));
  };

  const close = () => {
    if (animating.current) {
      return;
    }
    animateLayout(false, onClose);
  };

  // 生成 SVG 渐变组件
  const renderGradientBackground = (config: IGradientConfig) => {
    const { direction = 'vertical', colors, locations } = config;

    let x1, y1, x2, y2;
    switch (direction) {
      case 'horizontal':
        x1 = '0%';
        y1 = '0%';
        x2 = '100%';
        y2 = '0%';
        break;
      case 'diagonal':
        x1 = '0%';
        y1 = '0%';
        x2 = '100%';
        y2 = '100%';
        break;
      case 'vertical':
      default:
        x1 = '0%';
        y1 = '0%';
        x2 = '0%';
        y2 = '100%';
        break;
    }

    return (
      <SvgComponent
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%',
        }}
        preserveAspectRatio="none"
      >
        <Defs>
          <SvgLinearGradient id="gradient" x1={x1} y1={y1} x2={x2} y2={y2}>
            {colors.map((color, index) => {
              const offset = locations?.[index] ?? index / (colors.length - 1);
              return (
                <Stop key={index} offset={`${offset * 100}%`} stopColor={color} stopOpacity="1" />
              );
            })}
          </SvgLinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#gradient)" />
      </SvgComponent>
    );
  };

  const rootClass = classNames(
    'absolute w-full h-full top-0 left-0 right-0 z-810',
    { hidden: !isOpened, block: isOpened },
    className,
  );

  return (
    <Modal animationType="fade" transparent visible={isOpened} onRequestClose={close}>
      <View className={rootClass} style={style}>
        <Animated.View
          // @ts-ignore
          className="top-0 left-0 w-full h-full absolute z-810"
          style={{ opacity }}
        >
          <View onClick={close} className="top-0 left-0 w-full h-full absolute bg-0000004D" />
        </Animated.View>
        <Animated.View
          // @ts-ignore
          className={classNames('absolute bottom-0 w-full z-811', {
            'bg-white': !gradientConfig?.enabled,
          })}
          style={[
            {
              transform: [{ translateY: translateY }],
              height: Number(height),
              overflow: 'hidden', // 确保圆角效果正确显示
            },
            panelStyle as any,
          ]}
        >
          {gradientConfig?.enabled &&
            gradientConfig.colors &&
            gradientConfig.colors.length >= 2 &&
            renderGradientBackground(gradientConfig)}
          {showCloseIcon && (
            <View
              className="w-24 h-24 flex flex-row justify-center items-center absolute top-7 right-10 tap z-50"
              hoverStyle={{ opacity: 0.7 }}
              onClick={close}
            >
              <SvgImage name="svg_close-small" className="w-12 h-12" />
            </View>
          )}
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
};

export default React.memo(FloatLayout);
