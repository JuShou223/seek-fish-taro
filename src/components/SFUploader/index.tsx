import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, Text, Button, Input, InputProps } from '@tarojs/components';
import classNames from 'classnames';
import { openSettings } from 'react-native-permissions';

import type { IGlobalComponent } from '@/types/global';
import { hoverOpacity } from '@/style/tools';
import Taro from '@tarojs/taro';
import { showError, showSuccess } from '@/utils/toast';

import SvgImage from '@/components/base/SvgImage';
import SvgIcon from '@/components/base/SvgIcon';
import Loading from '@/components/base/Loading';
import { uploadFile } from '@/utils/upload';
import CDNImageForSize from '@/utils/cdnImage';
import SFImage from '@/components/SFImage';
import { checkImagePermissionAndroid } from '@/utils/tools';
import { isAndroid, isRN, isWeapp } from '@/utils/platform';

export interface IUploaderFile {
  rawFileUrl?: string;
  id?: number;
  url?: string;
  loading?: boolean;
}

interface IUploaderProps extends IGlobalComponent {
  onUploaded?: (file?: IUploaderFile[]) => void;
  type?: 'common' | 'special';
  limit?: number;
  multiple?: boolean;
  maxCount?: number; // 文件上限
  sizeLimit?: number; // 默认不限制 单位 字节
  initialFileList?: IUploaderFile[];
  disabled?: boolean;
}

const SFUploader: React.FC<IUploaderProps> = ({
  className,
  style,
  onUploaded,
  type = 'common',
  multiple = false,
  sizeLimit = -1, // 默认不限制
  maxCount = 9, // 默认最多9个
  initialFileList = [],
  disabled = false,
}) => {
  const _fileList = useRef<IUploaderFile[]>([]);
  const [fileList, setFileList] = React.useState<IUploaderFile[]>([]);
  const [isInitialLoad, setIsInitialLoad] = React.useState<boolean>(false);

  // 拖拽相关状态
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragIndex, setDragIndex] = useState<number>(-1);
  const [startY, setStartY] = useState<number>(0);
  const [startX, setStartX] = useState<number>(0);
  const [currentPosition, setCurrentPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const showUploader = useMemo(() => {
    if (multiple) {
      // 多选
      if (fileList.length < maxCount) {
        return true;
      } else {
        return false;
      }
    } else {
      if (fileList.length > 0) {
        return false;
      } else {
        return true;
      }
    }
  }, [fileList]);

  useEffect(() => {
    if (fileList.every(item => !item.loading) && isInitialLoad) {
      onUploaded?.(fileList);
    }
  }, [fileList, isInitialLoad]);

  useEffect(() => {
    if (initialFileList.length > 0) {
      setFileList([...initialFileList]);
      _fileList.current = [...initialFileList];
    }
    setIsInitialLoad(true);
  }, [initialFileList]);

  const onFilesSelected = async (files: Taro.chooseImage.ImageFile[]) => {
    if (multiple) {
      const count = fileList.length + files.length;
      console.log('🚀 ~ onFilesSelected ~ count:', count);
      if (count > maxCount) {
        showError(`最多上传${maxCount}张图片`);
        return;
      }
    }
    if (sizeLimit > 0) {
      for (let i = 0; i < files.length; i++) {
        // @ts-ignore
        const size = isRN && isAndroid() ? files[i].filesize : files[i].size;
        if (size > sizeLimit) {
          showError('文件大小超出限制');
          return;
        }
        if (fileList.some(item => item.rawFileUrl === files[i].path)) {
          showError('图片已上传');
          return;
        }
      }
    }
    _fileList.current = [
      ...fileList,
      ...files.map(file => ({ rawFileUrl: file.path, loading: true })),
    ];

    setFileList([..._fileList.current]);
    files.forEach(file => _uploadFile(file));
  };

  const _uploadFile = async (file: Taro.chooseImage.ImageFile) => {
    // 开始上传
    try {
      const { rawFileUrl, url, id } = await uploadFile(file.path);
      const _file = {
        rawFileUrl,
        url,
        id,
        loading: false,
      };
      // 更新文件
      const index = _fileList.current.findIndex(item => item.rawFileUrl === rawFileUrl);
      _fileList.current[index] = _file;

      setFileList([..._fileList.current]);
    } catch (e) {
      showError(e?.msg || '上传失败');
    }
    // });
  };

  const _chooseImage = async (tapIndex: number) => {
    setTimeout(async () => {
      const pass = await checkImagePermissionAndroid(tapIndex);
      if (!pass) {
        return;
      }
      Taro.chooseImage({
        count: multiple ? maxCount - fileList.length : 1,
        sizeType: ['original', 'compressed'],
        sourceType: [tapIndex === 0 ? 'album' : 'camera'],
        success(res) {
          console.log('🚀 ~ success ~ res:', res);
          onFilesSelected(res.tempFiles);
        },
        fail(err) {
          if (err?.errMsg?.includes('denied')) {
            showError(tapIndex === 0 ? '请在设置中打开相册权限' : '请在设置中打开相机权限');
            setTimeout(() => {
              openSettings();
            }, 1000);
          }
        },
      });
    }, 500);
  };

  const handleClick = () => {
    // 华为提审无法通过，所以只能选择相册
    const itemList = isAndroid() && isRN ? ['从相册中选择', '拍照'] : ['从相册中选择', '拍照'];
    // 只有提审的时候才用，其他时候正常使用拍照功能,itemList只能是['从相册中选择']
    // if (isAndroid() && isRN) {
    //   _chooseImage(0);
    // } else {
    //   Taro.showActionSheet({
    //     itemList,
    //     success: ({ tapIndex }) => {
    //       console.log('🚀 ~ handleClick ~ tapIndex:', tapIndex);
    //       _chooseImage(tapIndex);
    //     },
    //   }).catch(e => {});
    // }
    Taro.showActionSheet({
      itemList,
      success: ({ tapIndex }) => {
        console.log('🚀 ~ handleClick ~ tapIndex:', tapIndex);
        _chooseImage(tapIndex);
      },
    }).catch(e => {});
  };

  const handleRemoveClick = (index: number) => {
    // 移除图片
    if (index === -1) {
      setFileList([]);
      onUploaded?.([]);
    } else {
      _fileList.current.splice(index, 1);
      setFileList([..._fileList.current]);
      onUploaded?.([..._fileList.current]);
    }
  };

  // 拖拽相关函数
  const handleTouchStart = (e, index) => {
    console.log('🚀 ~ handleTouchStart ~ e:', e);
    if (type !== 'special' || disabled) return;
    // 阻止事件冒泡和默认行为，防止页面滚动
    e?.stopPropagation?.();
    e?.preventDefault?.();

    const touch = e.touches[0];
    setStartX(touch.clientX);
    setStartY(touch.clientY);
    setDragIndex(index);
    setIsDragging(true);
    setCurrentPosition({ x: 0, y: 0 });
  };

  const handleTouchMove = e => {
    if (!isDragging || type !== 'special' || disabled) return;
    // 阻止事件冒泡和默认行为，防止页面滚动
    e?.stopPropagation?.();
    e?.preventDefault?.();

    const touch = e.touches[0];
    const deltaX = touch.clientX - startX;
    const deltaY = touch.clientY - startY;
    setCurrentPosition({ x: deltaX, y: deltaY });
  };

  const handleTouchEnd = () => {
    if (!isDragging || type !== 'special' || disabled) return;
    // 计算新的位置
    const itemsPerRow = 5; // 每行显示5个图片
    const itemWidth = 60 + 8; // 图片宽度 + 间距
    const itemHeight = 60 + 8; // 图片高度 + 间距

    const deltaX = currentPosition.x;
    const deltaY = currentPosition.y;

    // 计算移动的行和列
    const moveRow = Math.round(deltaY / itemHeight);
    const moveCol = Math.round(deltaX / itemWidth);

    // 计算当前项目的行和列
    const currentRow = Math.floor(dragIndex / itemsPerRow);
    const currentCol = dragIndex % itemsPerRow;

    // 计算目标位置
    const targetRow = currentRow + moveRow;
    const targetCol = currentCol + moveCol;

    // 确保目标位置在有效范围内
    const targetRowClamped = Math.max(
      0,
      Math.min(Math.floor((fileList.length - 1) / itemsPerRow), targetRow),
    );
    const targetColClamped = Math.max(0, Math.min(itemsPerRow - 1, targetCol));

    // 计算目标索引
    let targetIndex = targetRowClamped * itemsPerRow + targetColClamped;

    // 确保目标索引在有效范围内
    targetIndex = Math.max(0, Math.min(fileList.length - 1, targetIndex));

    // 如果位置发生变化，则重新排序
    if (targetIndex !== dragIndex) {
      const newFileList = [...fileList];
      const [draggedItem] = newFileList.splice(dragIndex, 1);
      newFileList.splice(targetIndex, 0, draggedItem);

      _fileList.current = newFileList;
      setFileList(newFileList);
      onUploaded?.(newFileList);
    }

    // 重置拖拽状态
    setIsDragging(false);
    setDragIndex(-1);
    setCurrentPosition({ x: 0, y: 0 });
  };

  if (type === 'common') {
    const rootClass = classNames(
      'relative flex flex-col items-center justify-center  rounded-4 overflow-hidden',
      'w-123 h-73 bg-F9F9F9',
      'rounded-4',
      {
        'border border-DADADA border-dashed': fileList.length === 0,
      },
      className,
      style,
    );
    if (fileList.length > 0) {
      const fileInfo = fileList[0];
      return (
        <View className={rootClass} style={style} {...hoverOpacity}>
          {fileInfo.url ? (
            <Image
              src={CDNImageForSize({ url: fileInfo.url, pxWidth: 123 })}
              className="w-full h-full"
              mode="aspectFill"
              webp
            />
          ) : (
            fileInfo.rawFileUrl && (
              <Image src={fileInfo.rawFileUrl} className="w-full h-full" mode="aspectFill" />
            )
          )}
          {fileInfo.loading && (
            <View className="absolute top-0 bottom-0 left-0 right-0 flex flex-col items-center justify-center bg-00000066">
              <Loading />
            </View>
          )}

          <SvgIcon
            icon="svg_base_img-close"
            className="absolute top-6 right-6"
            iconClass="w-16 h-16"
            onClick={() => handleRemoveClick(-1)}
          />
        </View>
      );
    }

    return (
      <View className={rootClass} style={style} onClick={handleClick} {...hoverOpacity}>
        <SvgImage name="svg_image-select" className="h-20 w-22" />
        <Text className="mt-6 font-medium text-6A6A6A text-10">上传图片</Text>
      </View>
    );
  }

  const rootClass = classNames('flex flex-row flex-wrap', className);

  const blockClass = classNames('rounded-4', 'w-60 h-60');

  return (
    <View className={rootClass} style={style}>
      {fileList.map((item, index) => (
        <View
          key={item.rawFileUrl || item.url || index}
          className={classNames(
            blockClass,
            { 'ml-8': index % 5 !== 0 },
            { 'mt-8': index >= 5 },
            'border border-solid border-F3F5F7 relative',
            { 'z-10': isDragging && dragIndex === index }, // 拖拽中的元素提高层级
          )}
          style={
            isDragging && dragIndex === index
              ? {
                  transform: `translate(${currentPosition.x}px, ${currentPosition.y}px)`,
                  opacity: 0.8,
                  transition: 'none',
                }
              : {}
          }
          catchMove={type === 'special' && !disabled}
          onTouchStart={e => type === 'special' && !disabled && handleTouchStart(e, index)}
          onTouchMove={e => type === 'special' && !disabled && handleTouchMove(e)}
          onTouchEnd={() => type === 'special' && !disabled && handleTouchEnd()}
          onTouchCancel={() => type === 'special' && !disabled && handleTouchEnd()}
        >
          {item.url ? (
            <SFImage src={item.url} className={blockClass} cdnWidth={60} mode="aspectFill" />
          ) : (
            item.rawFileUrl && (
              <Image src={item.rawFileUrl} className={blockClass} mode="aspectFill" />
            )
          )}
          {item.loading && (
            <View className="absolute top-0 bottom-0 left-0 right-0 flex flex-col items-center justify-center rounded-4 bg-00000066">
              <Loading />
            </View>
          )}
          {!disabled && (
            <SvgIcon
              icon="svg_base_img-close"
              className="absolute top-6 right-6"
              iconClass="w-12 h-12"
              onClick={() => handleRemoveClick(index)}
            />
          )}
        </View>
      ))}
      {showUploader && !disabled && (
        <View
          {...hoverOpacity}
          onClick={handleClick}
          className={classNames(
            blockClass,
            'border border-BDC5CD border-dashed bg-F3F5F7 flex justify-center items-center',
            { 'ml-8': fileList.length % 5 !== 0, 'mt-8': fileList.length >= 5 },
          )}
        >
          <SvgImage name="svg_plus" className="w-13 h-14" />
        </View>
      )}
    </View>
  );
};

export default React.memo(SFUploader);
