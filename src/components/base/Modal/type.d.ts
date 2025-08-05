/*
 * @Author: bruce
 * @Date: 2024-08-17 11:46:35
 * @FilePath: /seek-fish-taro/src/components/base/Modal/type.d.ts
 * @Description:
 */
import type { IGlobalComponent } from '@/types/global';

export interface IModalProps extends IGlobalComponent {
  title?: string; // 标题
  content?: string; // 内容
  isOpened: boolean; // 开启状态
  onClose?: () => void; // 关闭回调
  cancelText?: string;
  confirmText?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  closeOnClickOverlay?: boolean;
  hideCancel?: boolean; // 隐藏取消按钮
  enableClose?: boolean; // 点击确认按钮后是否关闭弹窗
}
