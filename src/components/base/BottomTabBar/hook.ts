import { useAppStore } from '@/store';
import { useDidShow, useRouter } from '@tarojs/taro';

export const TabbarHeight = 83;

export const TabListData = [
  {
    id: 0,
    pagePath: '/pages/purchase/index',
    selectedIconName: 'svg_tabbar_home_active',
    iconName: 'svg_tabbar_home',
    text: '首页',
  },
  {
    id: 2,
    pagePath: '/pages/goods/category/index',
    selectedIconName: 'svg_tabbar_category_active',
    iconName: 'svg_tabbar_category',
    text: '分类',
  },
  {
    id: 1,
    pagePath: '/pages/workspace/index',
    selectedIconName: 'svg_tabbar_workspace_active',
    iconName: 'svg_tabbar_workspace',
    text: '工作台',
  },
  
  // {
  //   id: 2,
  //   pagePath: '/pages/im/index',
  //   selectedIconName: 'svg_tabbar_im_active',
  //   iconName: 'svg_tabbar_im',
  //   text: '消息',
  // },
  {
    id: 3,
    pagePath: '/pages/user/index',
    selectedIconName: 'svg_tabbar_user_active',
    iconName: 'svg_tabbar_user',
    text: '我的',
  },
];

export const useBottomTabBarHook = () => {
  const router = useRouter();

  useDidShow(props => {
    const currentTab = TabListData.find(item => item.pagePath === router.path);
    if (currentTab) {
      useAppStore.setState({ currentTab: currentTab.id });
    }
  });
};
