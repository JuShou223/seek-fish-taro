import Taro from '@tarojs/taro';

import envStore from '@/store/env';
import { useUserStore } from '@/store';
import { getPlatformId } from '@/utils/platform';
import { queryString } from '@/utils/string';
import { showError } from '@/utils/toast';

export type Method = 'GET' | 'DELETE' | 'POST' | 'PUT';

// TOKEN_IS_EMPTY(ExType.BUSINESS_ERROR，code:3008，msg:"TOKEN为空:}")
// TOKEN_PARSE_FAILED(ExType.BUSINESS_ERROR，code: 3009，msg:"TOKEN解析失败!")
// TOKEN_EXPIRED_OR_TOKEN_ERROR(ExType.BUSINESS_ERROR，code:3010，msg:"TOKEN过期或者TOKEN不正确!")
// TOKEN_VERIFY_FAILED(ExType.BUSINESS_ERROR，code: 3011msg:"TOKEN验证失败!")
// LOGIN_EXPIRED(ExType.BUSINESS_ERROR，code: 3012，msg:"登录过期!")
// LOGIN_OTHER_DEVICE(ExType.BUSINESS_ERROR，code: 3013msg:"账号在其他设备登录!")

const LOGOUT_SHORT_CODE = [3008, 3009, 3010, 3011, 3012, 3013, 3003, 2007];

interface IResponse<T extends any> {
  res?: T | undefined;
  err?: { msg: string } | null;
}
export interface IRequestConfig {
  needLoading?: boolean; // 显示loading
  fullResponse?: boolean; // 返回完整响应
  processError?: boolean; // 显示报错tips
  header?: TaroGeneral.IAnyObject;
  useCache?: boolean; // 是否使用缓存(报错时会走)
  forceCache?: boolean; // 强制使用缓存
  isForm?: boolean; // 以form表单形式提交
  needRegisterToken?: boolean; // 是否需要注册token
  apiHost?: string; // 接口地址 会覆盖默认配置 如 https://gate-test.wuyushepin.com
}

const DEFAULT_OPTIONS = {
  needLoading: false,
  fullResponse: false,
  processError: true,
  header: {},
  useCache: false,
  forceCache: false,
  isForm: false,
  needRegisterToken: false,
};

const showErrorToast = (msg: string, duration: number = 3000) => {
  showError(msg);
};

const URL_REGEX_STR = /(:([a-zA-Z0-9-_]{1,}))/g;
const urlParamsReg = new RegExp(URL_REGEX_STR);

const requestCreator = <T = any>(
  method: Method,
  url: string,
  params?: any,
  body?: any,
  options: IRequestConfig = {},
) => {
  const {
    processError,
    useCache,
    forceCache,
    needRegisterToken,
    needLoading,
    header = {},
    fullResponse,
    apiHost,
    ...otherOptions
  } = {
    ...DEFAULT_OPTIONS,
    ...(options || {}),
  };
  if (needLoading) {
    Taro.showLoading({
      title: '加载中...',
    });
  }

  const _params = { ...(params || {}) };
  if (params) {
    Object.keys(params).forEach(key => {
      if (params[key] === undefined || params[key] === null) {
        delete _params[key];
      }
    });
  }

  const deleteParamsKeys: string[] = [];
  let parseUrl = url;

  if (urlParamsReg.test(url)) {
    // 替换
    parseUrl = url.replace(urlParamsReg, (rk, ____, k) => {
      if (k != null && k.length > 0) {
        deleteParamsKeys.push(k);
      }
      return _params[k] || rk;
    });
    deleteParamsKeys.forEach(key => delete _params[key]);
  }
  const finalPath = queryString(parseUrl, _params);
  // 覆盖默认apiHost
  const finalUrl = apiHost
    ? `${apiHost}/api/${finalPath}`
    : `${envStore.getState().apiHost}/api/${finalPath}`;
  const _header: TaroGeneral.IAnyObject = {
    'Content-Type': 'application/json',
    FROM: process.env.TARO_ENV,
    platformId: getPlatformId(),
  };

  let token = useUserStore.getState().accessToken;
  console.log('[SeekFish][Req]: ', finalUrl, token);

  if (token) {
    _header.token = token;
  } else if (needRegisterToken) {
    //
    _header.token = useUserStore.getState().registerInfo?.accessToken;
  }

  const request: Taro.request.Option<any> = {
    url: finalUrl,
    header: { ..._header, ...header },
    method,
  };

  if (body) {
    if (options.isForm) {
      request.data = JSON.stringify(body);
    } else {
      request.data = body;
    }
  }

  if (forceCache) {
    // 强制缓存
    // 先不处理
    // return new Promise(resolve => {
    //   const cacheRes = getUserCache(getRequestCacheKey(method, finalUrl, body));
    //   resolve({ err: null, res: cacheRes });
    // });
  }

  return new Promise<IResponse<T>>(resolve => {
    const task = Taro.request(request);
    task
      .then(res => {
        if (needLoading) {
          Taro.hideLoading();
        }

        const { data: _data, header: responseHeader, statusCode } = res;
        console.log('🚀 ~ returnnewPromise ~ _data:', _data, statusCode);
        if (statusCode === 200) {
          // 正常请求
          const { code, shortCode, data, msg } = _data;
          if (code === 0) {
            // 正常请求
            if (fullResponse) {
              // 返回完整响应
              resolve({ res: _data, err: null });
            } else {
              resolve({ res: data, err: null });
            }
          } else {
            // 处理异常
            if (processError) {
              showErrorToast(msg || '请求异常, code: ' + code);
            }
            if (LOGOUT_SHORT_CODE.includes(shortCode)) {
              setTimeout(() => {
                useUserStore.getState().logout();
              }, 1500);
            }

            // if (shortCode === 2005) {
            // }
            resolve({ err: _data });
          }
        } else {
          // http异常
          if (processError) {
          }
          resolve({ err: { msg: '服务异常, code: ' + statusCode } });
        }

        // resolve({ res });
      })
      .catch(err => {
        console.log('🚀 ~ returnnewPromise ~ err:', err);
        const { errMsg, statusCode } = err;
        if (needLoading) {
          Taro.hideLoading();
        }
        if (processError) {
          // 显示报错提示
          Taro.showToast({
            title: errMsg,
            icon: 'error',
            duration: 3000,
          });
        }

        const _err = {
          msg: errMsg,
        };

        resolve({ err: _err });
      });
  });
};

export default {
  post: <T = any>(url: string, data?: any, options?: IRequestConfig) =>
    requestCreator<T>('POST', url, null, data, options),
  put: <T = any>(url: string, params?: any, data?: any, options?: IRequestConfig) =>
    requestCreator<T>('PUT', url, params, data, options),
  get: <T = any>(url: string, params?: any, options?: IRequestConfig) =>
    requestCreator<T>('GET', url, params, null, options),
  delete: <T = any>(url: string, params?: any, options?: IRequestConfig) =>
    requestCreator<T>('DELETE', url, params, null, options),
};
