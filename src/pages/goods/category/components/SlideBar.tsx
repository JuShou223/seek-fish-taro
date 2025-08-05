import SFImage from '@/components/SFImage';
import { IBrand } from '@/pages/goods/category/types';
import { hoverWhite } from '@/style/tools';
import { View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import React, { useEffect, useRef } from 'react';

interface ISlideBarProps {
  alphabet: string[];
  onChange?: (letter: string) => void;
}

const SlideBar: React.FC<ISlideBarProps> = ({ onChange, alphabet }) => {
  const [currentLetter, setCurrentLetter] = React.useState(alphabet[0]);

  useEffect(() => {
    onChange?.(currentLetter);
  }, [currentLetter]);

  const [isTouching, setIsTouching] = React.useState(false);

  const letterPos = useRef<{ [key: string]: { y: number; height: number } }>({});
  const makeSlideItemSelected = (y: number) => {
    if (y < 0) return;
    for (let i = 0; i < alphabet.length; i++) {
      // 遍历位置
      const letter = alphabet[i];

      const pos = letterPos.current[letter];
      if (!pos) return;

      if (y >= pos.y && y <= pos.y + pos.height) {
        if (currentLetter === alphabet[i]) return;
        setCurrentLetter(alphabet[i]);
      }
    }
  };
  const handleTouchStart = (e: any) => {
    setIsTouching(true);
    const y = process.env.TARO_ENV === 'weapp' ? e.touches[0].clientY : e.detail.y;
    makeSlideItemSelected(y);
  };
  const handleTouchMove = (e: any) => {
    const touchY = process.env.TARO_ENV === 'weapp' ? e.touches[0].clientY : e.nativeEvent.pageY;
    makeSlideItemSelected(touchY);
  };
  const handleTouchEnd = (e: any) => {
    setIsTouching(false);
  };
  return (
    <View
      className="flex flex-col w-6 mb-20 h-416"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {alphabet.map(letter => (
        <View
          id={'letter_' + letter}
          ref={_ref => {
            if (process.env.TARO_ENV === 'weapp') {
              const query = Taro.createSelectorQuery();
              query.select('#letter_' + letter).boundingClientRect((res: any) => {
                if (res) {
                  letterPos.current[letter] = { y: res.top, height: res.height };
                }
              });
              query.exec();
            } else {
              _ref?.measureInWindow((_, y, width, height) => {
                const systemInfo = Taro.getSystemInfoSync();
                const _height = systemInfo.statusBarHeight || 0;
                letterPos.current[letter] = { y: y + _height, height };
              });
            }
          }}
          className={classNames(
            'text-12 font-medium w-16 h-18 text-center',
            currentLetter === letter ? 'text-1E40AF font-bold' : 'text-6B7280',
          )}
          key={'letter_' + letter}
        >
          {letter}
        </View>
      ))}
    </View>
  );
};

export default React.memo(SlideBar);
