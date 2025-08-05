import { isLocalDev } from '@/utils/platform';

/*
 * @Author: bruce
 * @Date: 2024-11-19 20:13:08
 * @FilePath: /seek-fish-taro/src/pages/workspace/constants.ts
 * @Description:
 */
export const BannerImage = 'https://static.wuyushepin.com/static/img/1110-5tJsBB.png';
export const ChannelList = [
  {
    name: '闲鱼严选',
    icon: 'svg_workspace_xianyu',
    path: '/pages/workspace/xianyu/store/index',
    bindPath: '/pages/workspace/xianyu/bind/index',
    bindKey: 'xianyu',
  },
  // {
  //   name: '朋友圈',
  //   icon: 'svg_workspace_pyq',
  //   path: '',
  // },
  {
    name: '抖店',
    icon: 'svg_workspace_doudian',
    path: '',
  },
  {
    name: '快手',
    icon: 'svg_workspace_kuaishou',
    path: '',
  },
  {
    name: '小红书',
    icon: 'svg_workspace_xiaohongshu',
    path: '',
  },
  {
    name: '得物',
    icon: 'svg_workspace_dewu',
    path: '',
  },
];

export const ManagementList = [
  {
    name: '商品库',
    icon: 'svg_workspace_icon_1',
    backgroundColor: '#FFFCF8',
    path: '/pages/workspace/library/index',
  },
  {
    name: '库存明细',
    icon: 'svg_workspace_icon_2',
    backgroundColor: '#F8FAFF',
    path: '/pages/workspace/stock/index',
  },
  {
    name: '售卖订单',
    icon: 'svg_workspace_icon_3',
    backgroundColor: '#FCF8FF',
    path: '/pages/order/list/index?orderPageType=2',
  },
  {
    name: '采购订单',
    icon: 'svg_workspace_icon_4',
    backgroundColor: '#F8FAFF',
    path: '/pages/order/list/index?orderPageType=1',
  },
  {
    name: '受托结算',
    icon: 'svg_workspace_icon_5',
    backgroundColor: '#FFF4F4',
    path: '/pages/order/entrusted/list/index',
  },
  {
    name: '寄售结算',
    icon: 'svg_workspace_icon_6',
    backgroundColor: '#F8FAFF',
    path: '/pages/order/consign/list/index',
  },
  {
    name: '回收管理',
    icon: 'svg_workspace_icon_7',
    backgroundColor: '#FCF8FF',
    path: '/pages/order/recycle/list/index',
  },
];
