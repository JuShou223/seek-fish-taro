/* eslint-disable react/no-unused-state */
import { Component } from 'react';
import { View, Canvas, Image } from '@tarojs/components';
import Taro, { nextTick } from '@tarojs/taro';
import { hoverOpacity } from '@/style/tools';

import { ImageCropperProps, ImageCropperState, TouchEvent } from './types';
import './index.scss';

/**
 * 图片裁剪组件
 * 支持图片缩放、旋转、移动、裁剪等功能
 */
class ImageCropper extends Component<ImageCropperProps, ImageCropperState> {
  /** 默认属性值 */
  static defaultProps = {
    minWidth: 100, // 裁剪框最小宽度
    minHeight: 100, // 裁剪框最小高度
    maxWidth: 300, // 裁剪框最大宽度
    maxHeight: 300, // 裁剪框最大高度
    disableWidth: false, // 是否禁用裁剪框宽度调节
    disableHeight: false, // 是否禁用裁剪框高度调节
    disableRatio: false, // 是否锁定裁剪框比例
    exportScale: 3, // 导出图片相对于裁剪框的比例
    quality: 1, // 导出的图片质量(0-1)
    canvasTop: null, // canvas上边距
    canvasLeft: null, // canvas左边距
    minScale: 0.5, // 最小缩放比例
    maxScale: 2, // 最大缩放比例
    disableRotate: true, // 是否禁用旋转
    limitMove: true, // 是否限制移动范围
  };

  constructor(props) {
    super(props);
    const info = Taro.getSystemInfoSync();

    // 初始化状态
    this.state = {
      el: 'image-cropper', // canvas元素id
      info, // 设备信息
      INIT_IMGWIDTH: 0, // 图片初始宽度
      INIT_IMGHEIGHT: 0, // 图片初始高度
      TIME_BG: null, // 背景变暗定时器
      TIME_CUT_CENTER: null, // 居中定时器
      _touch_img_relative: [{ x: 0, y: 0 }], // 触摸点相对于图片中心的位置
      _flag_cut_touch: false, // 是否正在拖动裁剪框
      _hypotenuse_length: 0, // 双指触摸时斜边长度
      _flag_img_endtouch: false, // 是否结束触摸
      _flag_bright: true, // 背景是否亮
      _canvas_overflow: true, // canvas是否在屏幕外
      _canvas_width: 200, // canvas宽度
      _canvas_height: 200, // canvas高度
      origin_x: 0.5, // 图片旋转中心x
      origin_y: 0.5, // 图片��转中心y
      _cut_animation: false, // 是否开启过渡动画
      _img_top: info.windowHeight / 2, // 图片上边距
      _img_left: info.windowWidth / 2, // 图片左边距
      ctx: undefined,
      imageObject: undefined,
      CUT_START: undefined,

      width: 200, // 裁剪框宽度
      height: 200, // 裁剪框高度

      cutTop: null, // 裁剪框上边距
      cutLeft: null, // 裁剪框左边距
      angle: 0, // 图片旋转角度
      scale: 1, // 图片缩放比例
      imgWidth: null, // 图片宽度
      imgHeight: null, // 图片高度
    };
  }

  async componentDidMount() {
    // 组件挂载时的初始化
    this.initCanvas();

    this.computeCutSize();

    this.cutDetectionPosition();
    this.canvasDetectionPosition();

    // 触发加载完成回调
    if (this.props.imgSrc) {
      // await delay(1000);
      await this.pushImg();
      this.props.onLoad?.({ cropper: this });
    }
  }

  componentDidUpdate(prevProps) {
    // 图片源发生变化时重新加载
    if (prevProps.imgSrc !== this.props.imgSrc) {
      this.pushImg();
    }
  }

  MOVE_THROTTLE_FLAG = true; // 移动节流标识
  MOVE_THROTTLE: NodeJS.Timeout | string | number | undefined = undefined; // 移动节流定时器

  syncSetState<K extends keyof ImageCropperState>(state: Pick<ImageCropperState, K>) {
    return new Promise<void>(resolve => {
      this.setState(state, resolve);
    });
  }

  /**
   * 初始化canvas上下文
   */
  initCanvas = () => {
    if (!this.state.ctx) {
      this.setState({ ctx: Taro.createCanvasContext('image-cropper', this) });
    }
  };

  /**
   * 图片加载完成回调
   */
  imageLoad = () => {
    setTimeout(() => {
      this.props.onImageLoad?.(this.state.imageObject);
    }, 1000);
  };

  /**
   * 设置图片动画
   * @param transform 变换参数
   */
  setTransform = (transform: {
    x?: number;
    y?: number;
    angle?: number;
    scale?: number;
    cutX?: number;
    cutY?: number;
  }) => {
    if (!transform) return;

    // 处理旋转
    if (!this.props.disableRotate) {
      this.setState({
        angle: transform.angle ? this.state.angle! + transform.angle : this.state.angle,
      });
    }

    // 处理缩放
    let scale = this.state.scale!;
    if (transform.scale) {
      scale = this.state.scale! + transform.scale;
      scale = scale <= this.props.minScale! ? this.props.minScale! : scale;
      scale = scale >= this.props.maxScale! ? this.props.maxScale! : scale;
    }

    // 处理裁剪框位置
    let cutX = this.state.cutLeft;
    let cutY = this.state.cutTop;
    if (transform.cutX) {
      this.setState(
        {
          cutLeft: cutX! + transform.cutX,
        },
        () => {
          this.cutDetectionPosition();
        },
      );
    }
    if (transform.cutY) {
      this.setState(
        {
          cutTop: cutY! + transform.cutY,
        },
        () => {
          this.cutDetectionPosition();
        },
      );
    }

    // 处理图片位置
    const _img_top = transform.y ? this.state._img_top + transform.y : this.state._img_top;
    const _img_left = transform.x ? this.state._img_left + transform.x : this.state._img_left;

    // 图像边缘检测
    this.imgMarginDetectionScale();

    // 停止居中裁剪框，继续修改图片位置
    this.moveDuring();

    this.setState({
      scale,
      _img_top,
      _img_left,
    });

    if (!this.state._canvas_overflow) {
      this.draw();
    }

    // 结束操作
    this.moveStop();
  };

  /**
   * 图片边缘检测-位置
   */
  imgMarginDetectionPosition = (scale?: number) => {
    if (!this.props.limitMove) return;

    let left = this.state._img_left;
    let top = this.state._img_top;
    scale = scale || this.state.scale!;

    let img_width = this.state.imgWidth!;
    let img_height = this.state.imgHeight!;

    // 旋转90度时宽高互换
    if ((this.state.angle! / 90) % 2) {
      img_width = this.state.imgHeight!;
      img_height = this.state.imgWidth!;
    }

    left =
      this.state.cutLeft! + (img_width * scale) / 2 >= left
        ? left
        : this.state.cutLeft! + (img_width * scale) / 2;
    left =
      this.state.cutLeft! + this.state.width! - (img_width * scale) / 2 <= left
        ? left
        : this.state.cutLeft! + this.state.width! - (img_width * scale) / 2;
    top =
      this.state.cutTop! + (img_height * scale) / 2 >= top
        ? top
        : this.state.cutTop! + (img_height * scale) / 2;
    top =
      this.state.cutTop! + this.state.height! - (img_height * scale) / 2 <= top
        ? top
        : this.state.cutTop! + this.state.height! - (img_height * scale) / 2;

    this.setState({
      _img_left: left,
      _img_top: top,
      scale,
    });
  };

  /**
   * 检测剪裁框位置是否在允许的范围内(屏幕内)
   */
  cutDetectionPosition = () => {
    const _cutDetectionPositionTop = () => {
      if (this.state.cutTop! < 0) {
        this.setState({ cutTop: 0 });
      }
      if (this.state.cutTop! > this.state.info.windowHeight - this.state.height!) {
        this.setState({
          cutTop: this.state.info.windowHeight - this.state.height!,
        });
      }
    };

    const _cutDetectionPositionLeft = () => {
      if (this.state.cutLeft! < 0) {
        this.setState({ cutLeft: 0 });
      }
      if (this.state.cutLeft! > this.state.info.windowWidth - this.state.width!) {
        this.setState({
          cutLeft: this.state.info.windowWidth - this.state.width!,
        });
      }
    };

    // 裁剪框坐标处理
    if (this.state.cutTop == null && this.state.cutLeft == null) {
      this.setCutCenter();
    } else if (this.state.cutTop != null && this.state.cutLeft != null) {
      _cutDetectionPositionTop();
      _cutDetectionPositionLeft();
    } else if (this.state.cutTop != null && this.state.cutLeft == null) {
      _cutDetectionPositionTop();
      this.setState({ cutLeft: (this.state.info.windowWidth - this.state.width!) / 2 });
    } else if (this.state.cutTop == null && this.state.cutLeft != null) {
      _cutDetectionPositionLeft();
      this.setState({ cutTop: (this.state.info.windowHeight - this.state.height!) / 2 });
    }
  };

  /**
   * 阻止默认的页面滚动
   */
  preventTouchMove = () => {
    return false;
  };

  /**
   * 开始触摸操作
   */
  start = (e: TouchEvent) => {
    this.setState({
      _flag_img_endtouch: false,
    });

    if (e.touches.length === 1) {
      // 单指拖动
      this.setState({
        _touch_img_relative: [
          {
            x: e.touches[0].clientX - this.state._img_left,
            y: e.touches[0].clientY - this.state._img_top,
          },
        ],
      });
    } else {
      // 双��放大
      const width = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
      const height = Math.abs(e.touches[0].clientY - e.touches[1].clientY);

      this.setState({
        _touch_img_relative: [
          {
            x: e.touches[0].clientX - this.state._img_left,
            y: e.touches[0].clientY - this.state._img_top,
          },
          {
            x: e.touches[1].clientX - this.state._img_left,
            y: e.touches[1].clientY - this.state._img_top,
          },
        ],
        _hypotenuse_length: Math.sqrt(Math.pow(width, 2) + Math.pow(height, 2)),
      });
    }

    !this.state._canvas_overflow && this.draw();
  };

  /**
   * 触摸移动操作
   */
  move = (e: TouchEvent) => {
    if (this.state._flag_img_endtouch || !this.MOVE_THROTTLE_FLAG) return;

    this.MOVE_THROTTLE_FLAG = false;
    this.moveThrottle();

    this.moveDuring();

    if (e.touches.length === 1) {
      // 单指拖动
      let left = e.touches[0].clientX - this.state._touch_img_relative[0].x;
      let top = e.touches[0].clientY - this.state._touch_img_relative[0].y;

      this.setState(
        {
          _img_left: left,
          _img_top: top,
        },
        () => {
          this.imgMarginDetectionPosition();
        },
      );
    } else {
      // 双指缩���
      let width = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
      let height = Math.abs(e.touches[0].clientY - e.touches[1].clientY);
      let hypotenuse = Math.sqrt(Math.pow(width, 2) + Math.pow(height, 2));
      let scale = this.state.scale! * (hypotenuse / this.state._hypotenuse_length);

      // 计算旋转角度
      let current_deg = 0;
      if (!this.props.disableRotate) {
        const _touch_img_relative = [
          {
            x: e.touches[0].clientX - this.state._img_left,
            y: e.touches[0].clientY - this.state._img_top,
          },
          {
            x: e.touches[1].clientX - this.state._img_left,
            y: e.touches[1].clientY - this.state._img_top,
          },
        ];

        const first_atan =
          (180 / Math.PI) * Math.atan2(_touch_img_relative[0].y, _touch_img_relative[0].x);
        const first_atan_old =
          (180 / Math.PI) *
          Math.atan2(this.state._touch_img_relative[0].y, this.state._touch_img_relative[0].x);
        const second_atan =
          (180 / Math.PI) * Math.atan2(_touch_img_relative[1].y, _touch_img_relative[1].x);
        const second_atan_old =
          (180 / Math.PI) *
          Math.atan2(this.state._touch_img_relative[1].y, this.state._touch_img_relative[1].x);

        // 当前旋转的角度
        const first_deg = first_atan - first_atan_old;
        const second_deg = second_atan - second_atan_old;

        if (first_deg != 0) {
          current_deg = first_deg;
        } else if (second_deg != 0) {
          current_deg = second_deg;
        }

        this.setState({
          _touch_img_relative,
        });
      }

      this.setState({
        _hypotenuse_length: Math.sqrt(Math.pow(width, 2) + Math.pow(height, 2)),
        angle: this.state.angle! + current_deg,
        scale,
      });
    }

    !this.state._canvas_overflow && this.draw();
  };

  /**
   * 移动节流
   */
  moveThrottle = () => {
    // 安卓需要节流
    if (this.state.info.platform == 'android') {
      clearTimeout(this.MOVE_THROTTLE);
      this.MOVE_THROTTLE = setTimeout(() => {
        this.MOVE_THROTTLE_FLAG = true;
      }, 1000 / 40);
      return this.MOVE_THROTTLE_FLAG;
    } else {
      this.MOVE_THROTTLE_FLAG = true;
    }
  };

  /**
   * 移动中
   */
  moveDuring = () => {
    clearTimeout(this.state.TIME_CUT_CENTER);
    clearTimeout(this.state.TIME_BG);

    // 高亮背景
    if (!this.state._flag_bright) {
      this.setState({ _flag_bright: true });
    }
  };

  /**
   * 移动结束
   */
  moveStop = () => {
    clearTimeout(this.state.TIME_CUT_CENTER);
    clearTimeout(this.state.TIME_BG);

    // 自动居中延迟
    this.setState({
      TIME_CUT_CENTER: setTimeout(() => {
        if (!this.state._cut_animation) {
          this.setState({ _cut_animation: true });
          setTimeout(() => {
            this.setState({ _cut_animation: false }); // 300ms后取消动画
          }, 300);
        }
        this.setCutCenter(true);
      }, 1000),
    });

    // 背景变暗延迟
    this.setState({
      TIME_BG: setTimeout(() => {
        if (this.state._flag_bright) {
          this.setState({ _flag_bright: false });
        }
      }, 2000),
    });
  };

  /**
   * 设置裁剪框居中
   */
  setCutCenter = async (setLeftAndTop = false) => {
    let cut_top = (this.state.info.windowHeight - this.state.height) * 0.5;
    let cut_left = (this.state.info.windowWidth - this.state.width) * 0.5;

    // 顺序不能变
    if (setLeftAndTop) {
      await this.syncSetState({
        _img_top: this.state._img_top - this.state.cutTop! + cut_top,
        cutTop: cut_top,
        _img_left: this.state._img_left - this.state.cutLeft! + cut_left,
        cutLeft: cut_left,
      });
    } else {
      await this.syncSetState({
        // _img_top: this.state._img_top - this.state.cutTop! + cut_top,
        cutTop: cut_top,
        // _img_left: this.state._img_left - this.state.cutLeft! + cut_left,
        cutLeft: cut_left,
      });
    }
  };

  /**
   * 检测canvas位置是否在允许的范围内(屏幕内)
   */
  canvasDetectionPosition = () => {
    if (this.props.canvasTop == null && this.props.canvasLeft == null) {
      this.setState({
        _canvas_overflow: false,
        canvasTop: -5000,
        canvasLeft: -5000,
      });
    } else if (this.props.canvasTop != null && this.props.canvasLeft != null) {
      if (
        this.props.canvasTop < -this.state.height! ||
        this.props.canvasTop > this.state.info.windowHeight
      ) {
        this.setState({ _canvas_overflow: true });
      } else {
        this.setState({ _canvas_overflow: false });
      }
    } else if (this.props.canvasTop != null && this.props.canvasLeft == null) {
      this.setState({ canvasLeft: 0 });
    } else if (this.props.canvasTop == null && this.props.canvasLeft != null) {
      this.setState({ canvasTop: 0 });
      if (
        this.props.canvasLeft < -this.state.width! ||
        this.props.canvasLeft > this.state.info.windowWidth
      ) {
        this.setState({ _canvas_overflow: true });
      } else {
        this.setState({ _canvas_overflow: false });
      }
    }
  };

  /**
   * 图片边缘检测-缩放
   */
  imgMarginDetectionScale = () => {
    if (!this.props.limitMove) return;

    let scale = this.state.scale || 1;
    let img_width = this.state.imgWidth!;
    let img_height = this.state.imgHeight!;

    if ((this.state.angle! / 90) % 2) {
      img_width = this.state.imgHeight!;
      img_height = this.state.imgWidth!;
    }

    if (img_width * scale < this.state.width!) {
      scale = this.state.width! / img_width;
    }
    if (img_height * scale < this.state.height!) {
      scale = Math.max(scale, this.state.height! / img_height);
    }

    this.imgMarginDetectionPosition(scale);
  };

  /**
   * 计算图片尺寸
   */
  imgComputeSize = async () => {
    let img_width = this.state.imgWidth!;
    let img_height = this.state.imgHeight!;

    if (!this.state.INIT_IMGHEIGHT && !this.state.INIT_IMGWIDTH) {
      // 默认按图片最小边 = 对应裁剪框尺寸
      img_width = this.state.imageObject.width;
      img_height = this.state.imageObject.height;

      if (img_width / img_height > this.state.width! / this.state.height!) {
        img_height = this.state.height!;
        img_width = (this.state.imageObject.width / this.state.imageObject.height) * img_height;
      } else {
        img_width = this.state.width!;
        img_height = (this.state.imageObject.height / this.state.imageObject.width) * img_width;
      }
    } else if (this.state.INIT_IMGHEIGHT && !this.state.INIT_IMGWIDTH) {
      img_width =
        (Number(this.state.imageObject.width) / Number(this.state.imageObject.height)) *
        Number(this.state.INIT_IMGHEIGHT);
    } else if (!this.state.INIT_IMGHEIGHT && this.state.INIT_IMGWIDTH) {
      img_height =
        (Number(this.state.imageObject.height) / Number(this.state.imageObject.width)) *
        Number(this.state.INIT_IMGWIDTH);
    }

    await this.syncSetState({
      imgWidth: img_width,
      imgHeight: img_height,
    });
  };

  /**
   * 结束触摸
   */
  end = () => {
    this.setState({ _flag_img_endtouch: true });
    this.moveStop();
  };

  getCroppedImg = () => {
    return new Promise(resolve => {
      this.draw(() => {
        this.getImg(res => {
          resolve(res);
        });
      });
    });
  };

  /**
   * 点击中间剪裁框处理
   */
  click = (event: TouchEvent) => {
    this.draw(() => {
      const x = event.detail ? event.detail.x : event.touches[0].clientX;
      const y = event.detail ? event.detail.y : event.touches[0].clientY;

      if (
        x >= this.state.cutLeft! &&
        x <= this.state.cutLeft! + this.state.width! &&
        y >= this.state.cutTop! &&
        y <= this.state.cutTop! + this.state.height!
      ) {
        this.getImg(res => {
          this.props.onTapCut?.(res);
        });
      }
    });
  };

  /**
   * 渲染canvas
   */
  draw = (callback?: () => void) => {
    if (!this.props.imgSrc) return;
    if (!this.state.ctx) return;

    const draw = () => {
      // 图片实际大小
      const img_width = this.state.imgWidth! * this.state.scale! * this.props.exportScale!;
      const img_height = this.state.imgHeight! * this.state.scale! * this.props.exportScale!;

      // canvas和图片的相对距离
      const xpos = this.state._img_left - this.state.cutLeft!;
      const ypos = this.state._img_top - this.state.cutTop!;

      // 旋转画布
      this.state.ctx.translate(xpos * this.props.exportScale!, ypos * this.props.exportScale!);
      this.state.ctx.rotate((this.state.angle! * Math.PI) / 180);
      this.state.ctx.drawImage(
        this.props.imgSrc,
        -img_width / 2,
        -img_height / 2,
        img_width,
        img_height,
      );
      this.state.ctx.draw(false, callback);
    };

    if (this.state.ctx.width != this.state.width! || this.state.ctx.height != this.state.height!) {
      this.setState(
        {
          _canvas_height: this.state.height!,
          _canvas_width: this.state.width!,
        },
        () => {
          setTimeout(draw, 40);
        },
      );
    } else {
      draw();
    }
  };

  /**
   * 加载（更换）图片
   */
  pushImg = async () => {
    if (!this.props.imgSrc) return;

    const res = await Taro.getImageInfo({
      src: this.props.imgSrc,
    });
    await this.syncSetState({ imageObject: res });
    await this.imgComputeSize();
    if (this.props.limitMove) {
      this.imgMarginDetectionScale();
    }
    this.draw();
    setTimeout(() => {
      this.props.onImageLoad?.(this.state.imageObject);
    }, 1000);
  };

  /**
   * 获取图片信息
   */
  getImg = (getCallback: (data: { url: string; width: number; height: number }) => void) => {
    this.draw(() => {
      const options: Taro.canvasToTempFilePath.Option = {
        width: this.state.width! * this.props.exportScale!,
        height: Math.round(this.state.height! * this.props.exportScale!),
        destWidth: this.state.width! * this.props.exportScale!,
        destHeight: Math.round(this.state.height!) * this.props.exportScale!,
        fileType: 'png',
        quality: this.props.quality,
        canvasId: this.state.el,
        success: res => {
          getCallback({
            url: res.tempFilePath,
            width: options.destWidth!,
            height: options.destHeight!,
          });
        },
      };
      Taro.canvasToTempFilePath(options, this);
    });
  };

  /**
   * 裁剪框触摸开始
   */
  cutTouchStart = (e: any) => {
    let currentX = e.touches[0].clientX;
    let currentY = e.touches[0].clientY;

    // 获取四个角的坐标范围
    let cutbox_top4 = this.state.cutTop! + this.state.height! - 30;
    let cutbox_bottom4 = this.state.cutTop! + this.state.height! + 20;
    let cutbox_left4 = this.state.cutLeft! + this.state.width! - 30;
    let cutbox_right4 = this.state.cutLeft! + this.state.width! + 30;

    let cutbox_top3 = this.state.cutTop! - 30;
    let cutbox_bottom3 = this.state.cutTop! + 30;
    let cutbox_left3 = this.state.cutLeft! + this.state.width! - 30;
    let cutbox_right3 = this.state.cutLeft! + this.state.width! + 30;

    let cutbox_top2 = this.state.cutTop! - 30;
    let cutbox_bottom2 = this.state.cutTop! + 30;
    let cutbox_left2 = this.state.cutLeft! - 30;
    let cutbox_right2 = this.state.cutLeft! + 30;

    let cutbox_top1 = this.state.cutTop! + this.state.height! - 30;
    let cutbox_bottom1 = this.state.cutTop! + this.state.height! + 30;
    let cutbox_left1 = this.state.cutLeft! - 30;
    let cutbox_right1 = this.state.cutLeft! + 30;

    // 判断触摸点在哪个角
    if (
      currentX > cutbox_left4 &&
      currentX < cutbox_right4 &&
      currentY > cutbox_top4 &&
      currentY < cutbox_bottom4
    ) {
      this.moveDuring();
      this.setState({
        _flag_cut_touch: true,
        _flag_img_endtouch: true,
        CUT_START: {
          width: this.state.width,
          height: this.state.height,
          x: currentX,
          y: currentY,
          corner: 4,
        },
      });
    } else if (
      currentX > cutbox_left3 &&
      currentX < cutbox_right3 &&
      currentY > cutbox_top3 &&
      currentY < cutbox_bottom3
    ) {
      this.moveDuring();
      this.setState({
        _flag_cut_touch: true,
        _flag_img_endtouch: true,
        CUT_START: {
          width: this.state.width,
          height: this.state.height,
          x: currentX,
          y: currentY,
          cut_top: this.state.cutTop,
          cut_left: this.state.cutLeft,
          corner: 3,
        },
      });
    } else if (
      currentX > cutbox_left2 &&
      currentX < cutbox_right2 &&
      currentY > cutbox_top2 &&
      currentY < cutbox_bottom2
    ) {
      this.moveDuring();
      this.setState({
        _flag_cut_touch: true,
        _flag_img_endtouch: true,
        CUT_START: {
          width: this.state.width,
          height: this.state.height,
          cut_top: this.state.cutTop,
          cut_left: this.state.cutLeft,
          x: currentX,
          y: currentY,
          corner: 2,
        },
      });
    } else if (
      currentX > cutbox_left1 &&
      currentX < cutbox_right1 &&
      currentY > cutbox_top1 &&
      currentY < cutbox_bottom1
    ) {
      this.moveDuring();
      this.setState({
        _flag_cut_touch: true,
        _flag_img_endtouch: true,
        CUT_START: {
          width: this.state.width,
          height: this.state.height,
          cut_top: this.state.cutTop,
          cut_left: this.state.cutLeft,
          x: currentX,
          y: currentY,
          corner: 1,
        },
      });
    }
  };

  /**
   * 裁剪框触摸移动
   */
  cutTouchMove = (e: any) => {
    if (this.state._flag_cut_touch && this.MOVE_THROTTLE_FLAG) {
      if (this.props.disableRatio && (this.props.disableWidth || this.props.disableHeight)) return;

      this.MOVE_THROTTLE_FLAG = false;
      this.moveThrottle();

      let width = this.state.width!;
      let height = this.state.height!;
      let cut_top = this.state.cutTop!;
      let cut_left = this.state.cutLeft!;

      const size_correct = () => {
        width =
          width <= this.props.maxWidth!
            ? width >= this.props.minWidth!
              ? width
              : this.props.minWidth!
            : this.props.maxWidth!;
        height =
          height <= this.props.maxHeight!
            ? height >= this.props.minHeight!
              ? height
              : this.props.minHeight!
            : this.props.maxHeight!;
      };

      const size_inspect = () => {
        if (
          (width > this.props.maxWidth! ||
            width < this.props.minWidth! ||
            height > this.props.maxHeight! ||
            height < this.props.minHeight!) &&
          this.props.disableRatio
        ) {
          size_correct();
          return false;
        } else {
          size_correct();
          return true;
        }
      };
      if (!this.state.CUT_START) return;

      height =
        this.state.CUT_START.height! +
        (this.state.CUT_START.corner! > 1 && this.state.CUT_START.corner! < 4 ? 1 : -1) *
          (this.state.CUT_START.y! - e.touches[0].clientY);

      switch (this.state.CUT_START.corner) {
        case 1:
          width = this.state.CUT_START.width! + this.state.CUT_START.x! - e.touches[0].clientX;
          if (this.props.disableRatio) {
            height = width / (this.state.width! / this.state.height!);
          }
          if (!size_inspect()) return;
          cut_left = this.state.CUT_START.cut_left! - (width - this.state.CUT_START.width!);
          break;
        case 2:
          width = this.state.CUT_START.width! + this.state.CUT_START.x! - e.touches[0].clientX;
          if (this.props.disableRatio) {
            height = width / (this.state.width! / this.state.height!);
          }
          if (!size_inspect()) return;
          cut_top = this.state.CUT_START.cut_top! - (height - this.state.CUT_START.height!);
          cut_left = this.state.CUT_START.cut_left! - (width - this.state.CUT_START.width!);
          break;
        case 3:
          width = this.state.CUT_START.width! - this.state.CUT_START.x! + e.touches[0].clientX;
          if (this.props.disableRatio) {
            height = width / (this.state.width! / this.state.height!);
          }
          if (!size_inspect()) return;
          cut_top = this.state.CUT_START.cut_top! - (height - this.state.CUT_START.height!);
          break;
        case 4:
          width = this.state.CUT_START.width! - this.state.CUT_START.x! + e.touches[0].clientX;
          if (this.props.disableRatio) {
            height = width / (this.state.width! / this.state.height!);
          }
          if (!size_inspect()) return;
          break;
      }

      if (!this.props.disableWidth && !this.props.disableHeight) {
        this.setState({
          width,
          cutLeft: cut_left,
          height,
          cutTop: cut_top,
        });
      } else if (!this.props.disableWidth) {
        this.setState({
          width,
          cutLeft: cut_left,
        });
      } else if (!this.props.disableHeight) {
        this.setState({
          height,
          cutTop: cut_top,
        });
      }

      this.imgMarginDetectionScale();
    }
  };

  /**
   * 裁剪框触摸结束
   */
  cutTouchEnd = () => {
    this.moveStop();
    this.setState({
      _flag_cut_touch: false,
    });
  };

  /**
   * 计算裁剪框尺寸
   */
  computeCutSize = () => {
    if (this.state.width! > this.state.info.windowWidth) {
      this.setState({
        width: this.state.info.windowWidth,
      });
    } else if (this.state.width! + this.state.cutLeft! > this.state.info.windowWidth) {
      this.setState({
        cutLeft: this.state.info.windowWidth - this.state.cutLeft!,
      });
    }

    if (this.state.height! > this.state.info.windowHeight) {
      this.setState({
        height: this.state.info.windowHeight,
      });
    } else if (this.state.height! + this.state.cutTop! > this.state.info.windowHeight) {
      this.setState({
        cutTop: this.state.info.windowHeight - this.state.cutTop!,
      });
    }

    !this.state._canvas_overflow && this.draw();
  };

  /**
   * 设置剪裁框位置
   */
  setCutXY = (x: number, y: number) => {
    this.setState({
      cutTop: y,
      cutLeft: x,
    });
  };

  /**
   * 设置剪裁框尺寸
   */
  setCutSize = (w: number, h: number) => {
    this.setState(
      {
        width: w,
        height: h,
      },
      () => {
        this.computeCutSize();
      },
    );
  };

  /**
   * 设置剪裁框宽度
   * @deprecated 即将废弃
   */
  setWidth = (width: number) => {
    this.setState({ width }, () => {
      this.computeCutSize();
    });
  };

  /**
   * 设置剪裁框高度
   * @deprecated 即将废弃
   */
  setHeight = (height: number) => {
    this.setState({ height }, () => {
      this.computeCutSize();
    });
  };

  /**
   * 初始化图片，包括位置、大小、旋转角度
   */
  imgReset = () => {
    this.setState({
      scale: 1,
      angle: 0,
      _img_top: this.state.info.windowHeight / 2,
      _img_left: this.state.info.windowWidth / 2,
    });
  };

  handleTapDone = async () => {
    const res: any = await this.getCroppedImg();
    this.props.onTapDone?.(res);
  };

  render() {
    const { _flag_bright, _cut_animation, _canvas_height, _canvas_width, _img_left, _img_top } =
      this.state;

    const { imgSrc, exportScale, canvasLeft, canvasTop } = this.props;
    const { cutTop, cutLeft, width, height, imgWidth, imgHeight, scale, angle, el } = this.state;

    return (
      <View className="image-cropper" onTouchMove={this.preventTouchMove}>
        <View
          className="main"
          onTouchEnd={this.cutTouchEnd}
          onTouchStart={this.cutTouchStart}
          onTouchMove={this.cutTouchMove}
          onClick={this.click}
        >
          {/* 裁剪区域遮罩 */}
          <View className="content">
            <View
              className={`content_top bg_gray ${_flag_bright ? '' : 'bg_black'}`}
              style={{
                height: `${cutTop}px`,
                transitionProperty: _cut_animation ? '' : 'background',
              }}
            />

            {/* 中间部分 */}
            <View className="content_middle" style={{ height: `${height}px` }}>
              <View
                className={`content_middle_left bg_gray ${_flag_bright ? '' : 'bg_black'}`}
                style={{
                  width: `${cutLeft}px`,
                  transitionProperty: _cut_animation ? '' : 'background',
                }}
              />

              {/* 裁剪框 */}
              <View
                className="content_middle_middle"
                style={{
                  width: `${width}px`,
                  height: `${height}px`,
                  transitionDuration: '.3s',
                  transitionProperty: _cut_animation ? '' : 'background',
                }}
              >
                {/* 裁剪框边框 */}
                <View className="border border-top-left" />
                <View className="border border-top-right" />
                <View className="border border-right-top" />
                <View className="border border-right-bottom" />
                <View className="border border-bottom-right" />
                <View className="border border-bottom-left" />
                <View className="border border-left-bottom" />
                <View className="border border-left-top" />
              </View>

              <View
                className={`content_middle_right bg_gray ${_flag_bright ? '' : 'bg_black'}`}
                style={{ transitionProperty: _cut_animation ? '' : 'background' }}
              />
            </View>

            <View
              className={`content_bottom bg_gray ${_flag_bright ? '' : 'bg_black'}`}
              style={{ transitionProperty: _cut_animation ? '' : 'background' }}
            />
          </View>

          {/* 图片 */}
          <Image
            onLoad={this.imageLoad}
            onTouchStart={this.start}
            onTouchMove={this.move}
            onTouchEnd={this.end}
            style={{
              width: imgWidth ? `${imgWidth}px` : 'auto',
              height: imgHeight ? `${imgHeight}px` : 'auto',
              transform: `translate3d(${_img_left - imgWidth! / 2}px,${_img_top - imgHeight! / 2}px,0) scale(${scale}) rotate(${angle}deg)`,
              transitionDuration: `${_cut_animation ? 0.4 : 0}s`,
            }}
            className="img"
            src={imgSrc || ''}
          />
        </View>

        {/* 用于导出图片的canvas */}
        <Canvas
          canvasId={el}
          style={{
            width: `${_canvas_width * exportScale!}px`,
            height: `${_canvas_height * exportScale!}px`,
            left: `${canvasLeft}px`,
            top: `${canvasTop}px`,
          }}
          className="image-cropper-canvas"
        />
        <View className="absolute bottom-0 left-0 right-0 h-120 w-full bg-2C2A2D">
          <View className="flex flex-row justify-between items-center w-full mt-30 px-43 box-border">
            <View
              className="text-white text-16 font-medium"
              {...hoverOpacity}
              onClick={this.props.onTapCancel}
            >
              取消
            </View>
            <View
              className="text-white text-16 font-medium"
              {...hoverOpacity}
              onClick={this.handleTapDone}
            >
              完成
            </View>
          </View>

          {/* <SFButton>取消</SFButton>
          <SFButton>确定</SFButton> */}
        </View>
      </View>
    );
  }
}

export default ImageCropper;
