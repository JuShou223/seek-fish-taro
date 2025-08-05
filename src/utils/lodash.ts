/**
 * 优化的防抖函数，第一次调用时立即执行，之后在指定间隔内不再执行。
 *
 * @param fn - 要防抖的函数
 * @param wait - 防抖的时间间隔（毫秒）
 * @returns 返回一个新的函数，该函数在第一次调用时立即执行，之后在指定时间间隔内不再执行
 */
export function debounce(fn?: Function, wait: number = 300) {
  let timer: NodeJS.Timeout | null = null; // 定义定时器，初始为 null
  let isFirstCall = true; // 标记是否是第一次调用

  // 返回一个新的防抖函数
  return (...args: any[]) => {
    if (isFirstCall) {
      fn?.apply?.(this, args); // 第一次调用时立即执行
      isFirstCall = false; // 设置标记为 false
      timer = setTimeout(() => {
        isFirstCall = true; // 在指定时间后重置标记
      }, wait);
      return; // 直接返回，后续调用被忽略
    }

    // 如果不是第一次调用，直接返回，后续调用被忽略
    if (timer) return;
  };
}

/**
 * 节流函数，用于限制函数在一定时间内的执行频率。
 *
 * @param fn - 要节流的函数
 * @param wait - 节流的时间间隔（毫秒）
 * @param options - 配置选项
 * @param options.leading - 是否在节流开始时立即调用函数
 * @param options.trailing - 是否在节流结束时调用函数
 * @returns 返回一个新的函数，该函数在指定的时间间隔内只能执行一次
 */
export function throttle(
  fn?: Function,
  wait: number = 300,
  options: { leading?: boolean; trailing?: boolean } = {},
) {
  let inThrottle = false; // 标记是否在节流中
  let lastArgs: any[] | null = null; // 记录最后一次调用的参数

  // 调用函数的内部方法
  const invokeFunction = () => {
    if (lastArgs) {
      fn?.apply(this, lastArgs); // 使用保存的参数调用原函数
      lastArgs = null; // 清空参数
    }
  };

  // 返回一个新的节流函数
  return (...args: any[]) => {
    if (!inThrottle) {
      inThrottle = true; // 设置为正在节流状态
      if (options.leading) {
        fn?.apply(this, args); // 如果需要，立即调用函数
      } else {
        lastArgs = args; // 否则，记录参数
      }
      // 设置定时器
      setTimeout(() => {
        inThrottle = false; // 重置节流状态
        if (options.trailing) invokeFunction(); // 如果需要，调用函数
      }, wait);
    } else if (options.trailing) {
      lastArgs = args; // 更新最后一次调用的参数
    }
  };
}

export function waitDebounce<T extends (...args: any[]) => void>(
  func?: T,
  wait: number = 300,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    timeout = setTimeout(() => {
      func?.(...args);
    }, wait);
  };
}
