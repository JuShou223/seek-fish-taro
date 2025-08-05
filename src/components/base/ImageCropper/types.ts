export interface ImageCropperProps {
  imgSrc?: string;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  disableWidth?: boolean;
  disableHeight?: boolean;
  disableRatio?: boolean;
  exportScale?: number;
  quality?: number;
  canvasTop?: number | null;
  canvasLeft?: number | null;
  minScale?: number;
  maxScale?: number;
  disableRotate?: boolean;
  limitMove?: boolean;
  onLoad?: (cropper: any) => void;
  onTapCut?: (data: { url: string; width: number; height: number }) => void;
  onImageLoad?: (imageObject: any) => void;
  onTapCancel?: () => void;
  onTapDone?: (data: { url: string; width: number; height: number }) => void;
}

export interface ImageCropperState {
  el: string;
  info: any;
  INIT_IMGWIDTH: number | string;
  INIT_IMGHEIGHT: number | string;
  TIME_BG: any;
  TIME_CUT_CENTER: any;
  _touch_img_relative: Array<{ x: number; y: number }>;
  _flag_cut_touch: boolean;
  _hypotenuse_length: number;
  _flag_img_endtouch: boolean;
  _flag_bright: boolean;
  _canvas_overflow: boolean;
  _canvas_width: number;
  _canvas_height: number;
  origin_x: number;
  origin_y: number;
  _cut_animation: boolean;
  _img_top: number;
  _img_left: number;
  // _canvas_height2: number;
  // _canvas_width2: number;
  ctx: any;
  imageObject: any;

  angle?: number;
  scale?: number;

  cutTop?: number | null;
  cutLeft?: number | null;
  imgWidth?: number | null;
  imgHeight?: number | null;
  canvasTop?: number | null;
  canvasLeft?: number | null;
  _imgSrc?: string;

  width: number;
  height: number;

  // 裁剪相关状态
  CUT_START?: {
    width?: number;
    height?: number;
    x?: number;
    y?: number;
    corner?: number;
    cut_top?: number | null;
    cut_left?: number | null;
  };
}

/**
 * 触摸事件类型定义
 */
export interface TouchEvent {
  touches: Array<{
    clientX: number;
    clientY: number;
  }>;
  detail?: {
    x: number;
    y: number;
  };
}
