/*
 * @Author: bruce
 * @Date: 2024-09-19 21:48:12
 * @FilePath: /seek-fish-taro/src/components/SFTextOverflow/index.tsx
 * @Description: 超出文本隐藏
 */
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from '@tarojs/components';
import classNames from 'classnames';
import { isRN, isWeapp } from '@/utils/platform';

interface ISFTextOverflow {
  className?: string;
  style?: any;
  content: string;
  line: number; // 几行出现省略号
}

const SFTextOverflow: React.FC<ISFTextOverflow> = ({ content, line, className, style }) => {
  const wrapperClassName = classNames(
    'multiline-ellipsis',
    `clamp-${line}`,
    className ? className : 'font-semibold text-000 text-12',
  );

  return (
    <>
      {isRN && (
        <Text className={wrapperClassName} numberOfLines={line} style={style}>
          {content}
        </Text>
      )}
      {isWeapp && <Text className={wrapperClassName}>{content}</Text>}
    </>
  );
};

export default React.memo(SFTextOverflow);
