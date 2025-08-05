import Taro from '@tarojs/taro';
import { debounce } from '@/utils/lodash';
import { useUserStore } from '@/store';

/** 页面间事件通信通道
 * @supported weapp
 * @see https://developers.weixin.qq.com/miniprogram/dev/api/route/EventChannel.html
 */
interface EventChannel {
  /** 触发一个事件
   * @supported weapp
   * @see https://developers.weixin.qq.com/miniprogram/dev/api/route/EventChannel.emit.html
   */
  emit(
    /** 事件名称 */
    eventName: string,
    /** 事件参数 */
    ...args: any
  ): void;
  /** 持续监听一个事件
   * @supported weapp
   * @see https://developers.weixin.qq.com/miniprogram/dev/api/route/EventChannel.on.html
   */
  on(
    /** 事件名称 */
    eventName: string,
    /** 事件监听函数 */
    fn: TaroGeneral.EventCallback,
  ): void;
  /** 监听一个事件一次，触发后失效
   * @supported weapp
   * @see https://developers.weixin.qq.com/miniprogram/dev/api/route/EventChannel.once.html
   */
  once(
    /** 事件名称 */
    eventName: string,
    /** 事件监听函数 */
    fn: TaroGeneral.EventCallback,
  ): void;
  /** 取消监听一个事件。给出第二个参数时，只取消给出的监听函数，否则取消所有监听函数
   * @supported weapp
   * @see https://developers.weixin.qq.com/miniprogram/dev/api/route/EventChannel.off.html
   */
  off(
    /** 事件名称 */
    eventName: string,
    /** 事件监听函数 */
    fn: TaroGeneral.EventCallback,
  ): void;
}

interface Option {
  /** 是否需要登录 默认需要 */
  needLogin?: boolean;
  /** 需要跳转的应用内非 tabBar 的页面的路径, 路径后可以带参数。参数与路径之间使用 `?` 分隔，参数键与参数值用 `=` 相连，不同参数用 `&` 分隔；如 'path?key=value&key2=value2' */
  url: string;
  /** 接口调用结束的回调函数（调用成功、失败都会执行） */
  complete?: (res: TaroGeneral.CallbackResult) => void;
  /** 页面间通信接口，用于监听被打开页面发送到当前页面的数据。 */
  events?: TaroGeneral.IAnyObject;
  /** 接口调用失败的回调函数 */
  fail?: (res: TaroGeneral.CallbackResult) => void;
  /** 接口调用成功的回调函数 */
  success?: (res: TaroGeneral.CallbackResult & { eventChannel: EventChannel }) => void;
}

interface IBackOption {
  /** 接口调用结束的回调函数（调用成功、失败都会执行） */
  complete?: (res: TaroGeneral.CallbackResult) => void;
  /** 返回的页面数，如果 delta 大于现有页面数，则返回到首页。 */
  delta?: number;
  /** 接口调用失败的回调函数 */
  fail?: (res: TaroGeneral.CallbackResult) => void;
  /** 接口调用成功的回调函数 */
  success?: (res: TaroGeneral.CallbackResult) => void;
}

const _navigateTo = (option: Option): Promise<TaroGeneral.CallbackResult> => {
  const { needLogin = true } = option;
  if (option.url.startsWith('/pages/login') || !needLogin) {
    // 登录页不做校验
    return Taro.navigateTo(option);
  }
  if (!useUserStore.getState().isLogin()) {
    // 未登录
    // TODO: 记录页面url 登录后跳转
    return Taro.navigateTo({ url: '/pages/login/index' });
  }
  return Taro.navigateTo(option);
};

const _navigateWithParams = (
  url: string,
  params: Record<string, string | number | any>,
  options: {
    needLogin?: boolean;
    type: 'navigateTo' | 'redirectTo' | 'switchTab' | 'reLaunch';
  } = { type: 'navigateTo' },
) => {
  const { type, needLogin } = options;

  const search = Object.entries(params).reduce((acc, [key, value]) => {
    if (typeof value === 'object') {
      acc += `${key}=${JSON.stringify(value)}&`;
    } else {
      acc += `${key}=${value}&`;
    }
    return acc;
  }, '?');
  const _url = `${url}${search}`;
  if (type === 'navigateTo') {
    return _navigateTo({ url: _url, needLogin });
  }
  if (type === 'redirectTo') {
    return Taro.redirectTo({ url: _url });
  }
  if (type === 'switchTab') {
    return Taro.switchTab({ url: _url });
  }
  return Taro.reLaunch({ url: _url });
};

const _navigateBack = (options?: IBackOption): Promise<TaroGeneral.CallbackResult> => {
  if (Taro.getCurrentPages().length <= 1) {
    return Taro.reLaunch({ url: '/pages/purchase/index' });
  }
  return Taro.navigateBack(options);
};

const _switchTab = (option: Option): Promise<TaroGeneral.CallbackResult> => {
  const { needLogin = true } = option;
  if (needLogin && !useUserStore.getState().isLogin()) {
    // 未登录
    // TODO: 记录页面url 登录后跳转
    return Taro.navigateTo({ url: '/pages/login/index' });
  }
  return Taro.switchTab(option);
};

// @ts-ignore
export const navigateTo: typeof _navigateTo = debounce(_navigateTo, 300);
// @ts-ignore
export const navigateBack: typeof _navigateBack = debounce(_navigateBack, 300);
// @ts-ignore
export const navigateWithParams: typeof _navigateWithParams = debounce(_navigateWithParams, 300);
// @ts-ignore
export const switchTab: typeof _switchTab = debounce(_switchTab, 300);

export default {
  switchTab,
  navigateTo,
  navigateBack,
  navigateWithParams,
};
