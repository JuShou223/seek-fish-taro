import Reactotron from 'reactotron-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import reactotronZustand from 'reactotron-plugin-zustand';

import {
  useUserStore,
  envStore,
  useSearchStore,
  useAppStore,
  useCategoryStore,
  useGoodsStore,
  useOrderStore,
  useCreateWalletStore,
} from './src/store';

Reactotron.setAsyncStorageHandler(AsyncStorage)
  .configure({
    name: 'SeekFishTaro',
  })
  .use(
    reactotronZustand({
      stores: [
        { name: 'goods', store: useGoodsStore },
        { name: 'user', store: useUserStore },
        { name: 'env', store: envStore },
        { name: 'search', store: useSearchStore },
        { name: 'app', store: useAppStore },
        { name: 'category', store: useCategoryStore },
        { name: 'order', store: useOrderStore },
        { name: 'createWallet', store: useCreateWalletStore },
      ],
    }),
  )
  .useReactNative({
    // asyncStorage: false, // there are more options to the async storage.
    // networking: {
    //   // optionally, you can turn it off with false.
    //   ignoreUrls: /symbolicate/,
    // },
    // editor: false, // there are more options to editor
    // errors: { veto: stackFrame => false }, // or turn it off with false
    // overlay: false, // just turning off overlay
  })
  .connect();
