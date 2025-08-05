import type { IGlobalComponent } from '@/types/global';
import { CommonEventFunction, TextareaProps } from '@tarojs/components';

export interface ITextareaProps extends IGlobalComponent {
  style?: any;
  value: string;
  placeholder?: string;
  maxLength?: number;

  confirmType?: 'send' | 'search' | 'next' | 'done' | 'go';
  placeholderTextColor?: string;
  onInput?: (text: string) => void;
  blurOnSubmit?: boolean; // RN 按下回车禁用换行
}
