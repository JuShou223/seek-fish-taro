import { PropsWithChildren } from 'react';
import { useError, useLaunch, useTabItemTap } from '@tarojs/taro';
import { isWeapp } from '@/utils/platform';
import './style/tailwind.css';
import './app.scss';
import { initInLaunch } from './global';

function App({ children }: PropsWithChildren<any>) {
  useLaunch(options => {
    initInLaunch();
  });

  if (isWeapp) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useError(err => {
      console.log('[SeekFish][GlobalError]: ', err);
    });
  }

  // children 是将要会渲染的页面
  return children;
}

export default App;
