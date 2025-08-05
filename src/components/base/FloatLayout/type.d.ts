import type { IGlobalComponent } from '@/types/global';

/**
 * 渐变背景配置接口
 */
export interface IGradientConfig {
  /** 是否启用渐变背景 */
  enabled: boolean;
  /** 渐变方向，默认为 'vertical' */
  direction?: 'vertical' | 'horizontal' | 'diagonal';
  /** 渐变颜色数组，至少需要两个颜色 */
  colors: string[];
  /** 渐变位置数组，与colors对应，值范围0-1 */
  locations?: number[];
}

export interface IFloatLayoutProps extends IGlobalComponent {
  children?: React.ReactNode;
  duration?: number;
  isOpened: boolean;
  showCloseIcon?: boolean;
  onClose?: () => void;
  height?: number | string;
  panelStyle?: React.CSSProperties;
  /** 渐变背景配置 */
  gradientConfig?: IGradientConfig;
}
