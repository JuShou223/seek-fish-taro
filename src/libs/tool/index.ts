export const openSchemaUrl = (url: string) => {
  console.log('[SeekFish][ERR]: 小程序不支持打开链接 -> ', url);
};

export const isAppActive = (): boolean => {
  return true;
};

export const addAppActiveListener = (callback: () => void) => {
  callback();
};
