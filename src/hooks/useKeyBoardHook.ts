/*
 * @Author: bruce
 * @Date: 2024-09-22 12:41:53
 * @FilePath: /seek-fish-taro/src/hooks/useKeyBoardHook.ts
 * @Description: 处理键盘
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { isIOS, isRN } from '@/utils/platform';

let keyBoardListener: any = null;
export const useKeyBoardHook = () => {
  // rn键盘无法顶起页面
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [memoKeyBoardHeight, setMmoKeyBoardHeight] = useState(0);
  const focus = useRef(false);

  const changeFocus = val => {
    focus.current = val;
    if (!val) hideKeyboard();
  };

  const hideKeyboard = () => {
    Taro.hideKeyboard();
  };

  useEffect(() => {
    if (isIOS()) {
      keyBoardListener = Taro.onKeyboardHeightChange(res => {
        if (!memoKeyBoardHeight) {
          // 监听打开有延迟，存储键盘高度为后续快速打开
          const boardHeight = res.height;
          setMmoKeyBoardHeight(boardHeight);
          setKeyboardHeight(focus.current ? boardHeight : 0);
        }
      });
      return () => {
        if (keyBoardListener) {
          Taro.offKeyboardHeightChange();
        }
      };
    }
  }, []);

  return {
    keyboardHeight,
    memoKeyBoardHeight,
    focus,
    changeFocus,
    setKeyboardHeight,
  };
};
