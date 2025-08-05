import '@tarojs/rn-supporter/entry-file.js';

if (process.env.NODE_ENV === 'development') {
  console.log('[SeekFish][DEV]: 启动Reactotron...');
  require('./ReactotronConfig');
}
