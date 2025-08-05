/*
 * @Author: bruce
 * @Date: 2025-01-20 21:11:00
 * @FilePath: /seek-fish-taro/src/components/base/Toast/index.tsx
 * @Description:
 */
import { useEventBus } from '@/libs/eventBus';
import { View, Text, Image } from '@tarojs/components';
import { useRef, useState } from 'react';

import classNames from 'classnames';
import { DEFAULT_DURATION } from '@/utils/toast';
import SvgImage from '@/components/base/SvgImage';
import { isWeapp } from '@/utils/platform';

interface IToastProps {}

const SFToast: React.FC<IToastProps> = ({}) => {
  const [show, setShow] = useState(false);
  const timer = useRef<NodeJS.Timeout | null>(null);
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState<'success' | 'error' | 'none'>('none');

  useEventBus('show-toast', data => {
    const { title: _title = '', icon: _icon = 'none', duration = DEFAULT_DURATION } = data;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    timer.current = setTimeout(() => {
      setShow(false);
      setTitle('');
      setIcon('none');
      timer.current = null;
    }, duration);
    setShow(true);
    setTitle(_title);
    setIcon(_icon);
  });

  if (!show) return null;

  const centerClass = classNames(
    'flex flex-col items-center justify-center',
    'bg-2C2A2D rounded-8 max-w-320 min-w-120 px-11 py-12 box-border',
    {
      'min-h-120': icon !== 'none',
    },
  );

  return (
    <View className="absolute top-0 left-0 flex flex-col items-center justify-center w-screen h-screen z-9999">
      <View className={centerClass}>
        {icon !== 'none' ? (
          <SvgImage
            name={icon === 'success' ? 'svg_base_toast_success' : 'svg_base_toast_error'}
            className="w-32 h-32"
          />
        ) : null}
        <Text
          style={isWeapp ? { wordBreak: 'break-word' } : {}}
          className={classNames('text-white text-17 font-medium', {
            'mt-12': icon !== 'none',
          })}
        >
          {title}
        </Text>
      </View>
    </View>
  );
};

export default SFToast;
