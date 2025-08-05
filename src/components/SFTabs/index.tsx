import React from 'react';
import Taro, { nextTick } from '@tarojs/taro';
import { View } from '@tarojs/components';
import classNames from 'classnames';

import type { IGlobalComponent } from '@/types/global';
import { isWeapp } from '@/utils/platform';

export interface ISFTabs extends IGlobalComponent {
  tabs: string[];
  current: number;
  onCurrentChange: (index: number) => void;
  position?: string; // tab位置【center：居中、left：靠左】 默认：center
  activeColorClass?: string; // tab 激活色，默认：text-black
  activeColorBgClass?: string; // tab 激活色，默认：bg-black
  activeLineWidthClass?: string; // tab 激活线宽度样式，默认：w-55
  defaultColorClass?: string; // tab 未激活色，默认：text-black
  fontSizeClass?: string; // tab 文字大小，默认：text-14
}

interface ISFTabsState {
  tabPos: { x: number; width: number }[];
}

class SFTabs extends React.Component<ISFTabs, ISFTabsState> {
  constructor(props: ISFTabs) {
    super(props);
    this.state = {
      tabPos: [],
    };
  }

  // eslint-disable-next-line react/sort-comp
  shouldComponentUpdate(
    nextProps: Readonly<ISFTabs>,
    nextState: Readonly<ISFTabsState>,
    nextContext: any,
  ): boolean {
    const { tabPos } = nextState;
    const { current, tabs } = nextProps;
    if (JSON.stringify(tabPos) !== JSON.stringify(this.state.tabPos)) {
      return true;
    }
    if (JSON.stringify(tabs) !== JSON.stringify(this.props.tabs)) {
      return true;
    }
    if (current !== this.props.current) {
      return true;
    }

    return false;
  }

  componentDidMount() {
    if (isWeapp) {
      Taro.nextTick(() => {
        this.updateTabPositions();
      });
    }
  }

  componentDidUpdate(prevProps: ISFTabs) {
    if (isWeapp) {
      if (prevProps.current !== this.props.current) {
        this.updateTabPositions();
      }
    }
  }

  _tabPos: { x: number; width: number }[] = [];

  handleTabChange = (index: number) => {
    if (index === this.props.current) {
      return;
    }
    this.props.onCurrentChange(index);
  };

  updateTabPositions = () => {
    const { tabPos } = this.state;
    if (tabPos.length > 1 && tabPos[0].x > 0 && tabPos[1].x > 0) return;

    const { tabs } = this.props;

    tabs.forEach((_, index) => {
      const query = Taro.createSelectorQuery();
      query.select('#tab_' + index).boundingClientRect((res: any) => {
        const _pos = this._tabPos[index];
        if (_pos?.x && res.left - _pos.x < 2) return;
        this._tabPos[index] = { x: res.left, width: res.width };
        this.setState({ tabPos: [...this._tabPos] });
      });
      query.exec();
    });
  };

  getIndicatorStyle = () => {
    const { current, activeLineWidthClass = 'w-55' } = this.props;
    const { tabPos } = this.state;
    const pos = tabPos[current];
    if (!pos) {
      return {};
    }
    const center = pos.x + pos.width / 2;
    const activeLineWidth = parseInt(activeLineWidthClass.split('-')[1]);
    console.log(pos);
    console.log(center);
    console.log(activeLineWidth);
    return {
      left:
        process.env.TARO_ENV === 'weapp'
          ? center - activeLineWidth / 2
          : center -
            Number(Taro.pxTransform(activeLineWidth)) / 2 -
            Number(Taro.pxTransform(16)) ,
    };
  };

  handleTabLayout = (index: number, e: any) => {
    // const { tabPos } = this.state;
    const tabPos = [...this.state.tabPos];

    const layout = e.nativeEvent.layout;
    if (!layout || layout.x < 1) return;
    const { width: _width, height, x: _x, y } = layout;
    const width = Math.round(_width);
    const x = Math.round(_x);
    if (tabPos[index]) {
      if (tabPos[index]?.x === x && tabPos[index]?.width === width) return;
    }
    tabPos[index] = { x, width };
    console.log('🚀 ~ SFTabs ~ tabPos:', tabPos);
    this.setState({ tabPos: [...tabPos] });
  };

  render() {
    const {
      tabs,
      current,
      className,
      style,
      position = 'center',
      activeColorClass = 'text-black',
      activeColorBgClass = 'bg-black',
      activeLineWidthClass = 'w-55',
      defaultColorClass = 'text-black',
      fontSizeClass = '14px',
    } = this.props;
    const containerClass = classNames(
      'w-full flex-flex-col h-43',
      'box-border shrink-0',
      className,
    );
    const indicatorStyle = this.getIndicatorStyle();

    return (
      <View className={containerClass} style={style}>
        <View
          className={classNames('flex flex-row items-center h-41 shrink-0', {
            'justify-around': position === 'center',
          })}
        >
          {tabs.map((tab, index) => (
            <View
              id={'tab_' + index}
              key={tab}
              hoverStyle={{ opacity: 0.7 }}
              className={classNames(
                fontSizeClass,
                index === current ? activeColorClass : defaultColorClass,
                'tap',
                {
                  'font-semibold': index === current,
                  'font-normal': index !== current,
                  'mx-31': position === 'left',
                },
              )}
              onClick={() => this.handleTabChange(index)}
              // @ts-ignore
              onLayout={e => this.handleTabLayout(index, e)}
            >
              {tab}
            </View>
          ))}
        </View>
        <View className="w-full h-0 border-b-1px shrink relative">
          <View
            className={classNames(
              activeLineWidthClass,
              activeColorClass,
              activeColorBgClass,
              'h-2 absolute',
            )}
            style={indicatorStyle}
          />
        </View>
      </View>
    );
  }
}

export default SFTabs;
