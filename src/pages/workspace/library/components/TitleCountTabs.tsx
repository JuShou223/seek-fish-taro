/*
 * @Author: bruce
 * @Date: 2024-12-12 19:30:30
 * @FilePath: /seek-fish-taro/src/pages/workspace/library/components/TitleCountTabs.tsx
 * @Description:
 */
import { hoverOpacity } from '@/style/tools';
import { IGlobalComponent } from '@/types/global';
import { View, Text, ScrollView } from '@tarojs/components';
import classNames from 'classnames';
import React, { useState } from 'react';
import '../index.scss';

interface ITabItem {
  title: string;
  count?: number | string;
}

interface IProps extends IGlobalComponent {
  tabs: ITabItem[];
  initActive?: number;
  layout?: 'start' | 'between' | 'end';
  scrollLeft?: number;
  onChange?: (index: number) => void;
}

const TitleCountTabs: React.FC<IProps> = ({
  tabs,
  initActive = 0,
  layout = 'between',
  onChange,
  className,
  style,
  scrollLeft,
}) => {
  const [active, setActive] = useState(initActive);

  const handleTabClick = (index: number) => {
    setActive(index);
    onChange?.(index);
  };

  const rootClass = classNames(
    'flex flex-row items-center w-full',
    'box-border',
    'h-48',
    layout === 'start' && 'justify-start gap-20',
    layout === 'between' && 'justify-between',
    layout === 'end' && 'justify-end',
    className,
  );

  return (
    <ScrollView
      scrollX
      className="box-border px-12 whitespace-nowrap grow-0"
      enhanced
      showScrollbar={false}
      // @ts-ignore
      showsHorizontalScrollIndicator={false}
      scrollLeft={scrollLeft}
    >
      <View className={rootClass} style={style}>
        {tabs.map((tab, index) => (
          <View
            key={index}
            {...hoverOpacity}
            className={classNames(layout === 'start' ? 'mr-32' : '', 'mr-8')}
            onClick={() => handleTabClick(index)}
          >
            <View className="flex flex-row items-end">
              <Text
                className={classNames(
                  'text-2C2A2D',
                  active === index ? 'text-18 font-semibold' : 'text-16',
                )}
              >
                {tab.title}
              </Text>
              {Number(tab?.count) >= 0 ? (
                <Text
                  className={classNames(
                    'text-2C2A2D',
                    'mb-2',
                    active === index ? 'font-semibold' : 'font-normal',
                    'text-12 ',
                  )}
                >
                  {' '}
                  ({tab.count})
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default React.memo(TitleCountTabs);
