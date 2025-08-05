import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, Text, Button, Input, InputProps } from '@tarojs/components';
import classNames from 'classnames';
import { openSettings } from 'react-native-permissions';
import { Animated, PanResponder, StyleSheet, View as RNView } from 'react-native';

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
  // 为每个项目创建单独的 panResponder 和动画值
  const itemPanResponders = useRef<any[]>([]);
  const itemAnimatedPositions = useRef<Animated.ValueXY[]>([]);
  // 添加一个状态来跟踪PanResponders是否已初始化
  const [panRespondersReady, setPanRespondersReady] = useState<boolean>(false);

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
    const itemList = isAndroid() && isRN ? ['从相册中选择'] : ['从相册中选择', '拍照'];
    if (isAndroid() && isRN) {
      _chooseImage(0);
    } else {
      Taro.showActionSheet({
        itemList,
        success: ({ tapIndex }) => {
          console.log('🚀 ~ handleClick ~ tapIndex:', tapIndex);
          _chooseImage(tapIndex);
        },
      }).catch(e => {});
    }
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

  // 创建每个项目的 PanResponder 和动画值
  useEffect(() => {
    if (type === 'special' && !disabled && fileList.length > 0) {
      console.log('创建 PanResponder 和动画值, fileList.length:', fileList.length);

      const itemsPerRow = 5; // 每行显示5个图片
      const itemWidth = 60 + 8; // 图片宽度 + 间距
      const itemHeight = 60 + 8; // 图片高度 + 间距

      // 为每个项目创建动画值
      const newAnimatedPositions = Array(fileList.length)
        .fill(0)
        .map(() => new Animated.ValueXY());
      itemAnimatedPositions.current = newAnimatedPositions;

      // 为每个项目创建 PanResponder
      const newPanResponders = fileList.map((_, index) => {
        return PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onPanResponderGrant: () => {
            // 获取当前项目的动画值
            const animatedPosition = itemAnimatedPositions.current[index];
            // 停止任何正在进行的动画
            animatedPosition.stopAnimation();
            // 立即重置动画值
            animatedPosition.setValue({ x: 0, y: 0 });
            // 设置拖拽状态
            setDragIndex(index);
            setIsDragging(true);
          },
          onPanResponderMove: (_evt, gestureState) => {
            // 确保拖拽状态正确
            if (dragIndex !== index) {
              setDragIndex(index);
              setIsDragging(true);
            }
            // 获取当前项目的动画值
            const animatedPosition = itemAnimatedPositions.current[index];
            // 更新动画值
            animatedPosition.setValue({ x: gestureState.dx, y: gestureState.dy });
          },
          onPanResponderRelease: (_evt, gestureState) => {
            // 使用当前项的索引，而不是依赖 dragIndex 状态
            const currentDragIndex = index;
            if (currentDragIndex === -1) return;

            // 获取当前项目的动画值
            const animatedPosition = itemAnimatedPositions.current[index];

            // 计算移动的行和列
            const moveRow = Math.round(gestureState.dy / itemHeight);
            const moveCol = Math.round(gestureState.dx / itemWidth);

            // 计算当前项目的行和列
            const currentRow = Math.floor(currentDragIndex / itemsPerRow);
            const currentCol = currentDragIndex % itemsPerRow;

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
            if (targetIndex !== currentDragIndex) {
              const newFileList = [...fileList];
              const [draggedItem] = newFileList.splice(currentDragIndex, 1);
              newFileList.splice(targetIndex, 0, draggedItem);

              _fileList.current = newFileList;
              setFileList(newFileList);
              onUploaded?.(newFileList);
            }

            // 使用动画回到原位
            Animated.spring(animatedPosition, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
            }).start(() => {
              // 重置拖拽状态
              setIsDragging(false);
              setDragIndex(-1);
            });
          },
          onPanResponderTerminate: () => {
            // 获取当前项目的动画值
            const animatedPosition = itemAnimatedPositions.current[index];
            // 如果拖拽被中断，重置状态
            Animated.spring(animatedPosition, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
            }).start(() => {
              setIsDragging(false);
              setDragIndex(-1);
            });
          },
        });
      });

      itemPanResponders.current = newPanResponders;
      // 设置ready状态，触发重新渲染
      setPanRespondersReady(true);
    }
  }, [type, disabled, fileList]); // 依赖 fileList 而不仅是 fileList.length，确保在内容变化时重新创建

  // 在组件卸载或 fileList 变更前重置panRespondersReady状态
  useEffect(() => {
    return () => {
      if (panRespondersReady) {
        setPanRespondersReady(false);
      }
    };
  }, [fileList]);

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
        <Animated.View
          key={item.rawFileUrl || item.url || index}
          className={classNames(
            blockClass,
            { 'ml-8': index % 5 !== 0 },
            { 'mt-8': index >= 5 },
            'border border-solid border-F3F5F7 relative',
            { 'z-10': isDragging && dragIndex === index }, // 拖拽中的元素提高层级
          )}
          style={[
            isDragging && dragIndex === index
              ? {
                  opacity: 0.8,
                  zIndex: 10,
                }
              : {},
            // 使用对应索引的 Animated.ValueXY 控制位置
            isDragging && dragIndex === index && itemAnimatedPositions.current[index]
              ? {
                  transform: [
                    { translateX: itemAnimatedPositions.current[index].x },
                    { translateY: itemAnimatedPositions.current[index].y },
                  ],
                }
              : {},
          ]}
          {...(type === 'special' &&
          !disabled &&
          panRespondersReady &&
          itemPanResponders.current[index]
            ? itemPanResponders.current[index].panHandlers
            : {})}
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
        </Animated.View>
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
