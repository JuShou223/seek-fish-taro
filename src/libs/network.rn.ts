import { emit } from '@/libs/eventBus';
import { addEventListener, fetch } from '@react-native-community/netinfo';

let isCallback = false;

export const initNetworkListener = (callback: () => void) => {
  fetch().then(_state => {
    if (_state.isConnected) {
      callback();
    } else {
      // 执行监听
      const unsubscribe = addEventListener(state => {
        console.log('Connection', state);
        console.log('Connection type', state.type);
        console.log('Is connected?', state.isConnected);
        if (state.isConnected && !isCallback) {
          emit('network-change', { isConnected: true });
          callback();
          isCallback = true;
          unsubscribe();
        }
      });
    }
  });
};
