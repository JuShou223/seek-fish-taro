import { CoverImage, CoverView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Component } from 'react';
import './index.scss';

export default class CustomTabBar extends Component {
  state = {
    selected: 0,
    color: '#000000',
    selectedColor: '#DC143C',
    list: [
      {
        pagePath: '/pages/purchase/index',
        selectedIconPath: '../assets/tabbar/home-active.png',
        iconPath: '../assets/tabbar/home.png',
        text: '首页',
      },
      {
        pagePath: '/pages/sale/index',
        selectedIconPath: '../assets/tabbar/sale-active.png',
        iconPath: '../assets/tabbar/sale.png',
        text: '售卖',
      },
      // {
      //   pagePath: '/pages/im/index',
      //   selectedIconPath: '../assets/tabbar/im-active.png',
      //   iconPath: '../assets/tabbar/im.png',
      //   text: '消息',
      // },
      // {
      //   pagePath: '/pages/im/index',
      //   selectedIconPath: '../assets/tabbar/user-active.png',
      //   iconPath: '../assets/tabbar/user.png',
      //   text: '我的',
      // },
    ],
  };

  switchTab(index, url) {
    this.setSelected(index);
    Taro.switchTab({ url });
  }

  setSelected(idx: number) {
    this.setState({
      selected: idx,
    });
  }

  render() {
    const { list, selected, color, selectedColor } = this.state;

    return (
      <CoverView className="tab-bar">
        <CoverView className="tab-bar-border">123</CoverView>
        {list.map((item, index) => {
          return (
            <CoverView
              key={index}
              className="tab-bar-item"
              onClick={this.switchTab.bind(this, index, item.pagePath)}
            >
              <CoverImage src={selected === index ? item.selectedIconPath : item.iconPath} />
              <CoverView style={{ color: selected === index ? selectedColor : color }}>
                {item.text}
              </CoverView>
            </CoverView>
          );
        })}
      </CoverView>
    );
  }
}
