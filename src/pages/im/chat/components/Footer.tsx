/*
 * @Author: bruce
 * @Date: 2024-10-08 20:23:23
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/Footer.tsx
 * @Description:
 */
import { View, Text, Input } from '@tarojs/components';
import React, { useEffect, useMemo, useState } from 'react';
import classNames from 'classnames';

import { useKeyBoardHook } from '@/hooks/useKeyBoardHook';
import { usePhonePermisson } from '@/hooks/usePhonePermisson';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { isAndroid, isIOS, isRN } from '@/utils/platform';
import { uploadFile } from '@/utils/upload';
import Taro from '@tarojs/taro';
import { PicBaseInfo, sendMessage, sendMessageNotOss } from '@/libs/openim/index';
import { bottomSafeArea, bottomSafeAreaAll, px2pix } from '@/utils/screen';
import { useMessageStore } from '@/store/message';
import SvgImage from '@/components/base/SvgImage';
import { checkImagePermissionAndroid } from '@/utils/tools';
import { andoridBottomHeight } from '@/pages/user/utils/constant';
import { useUserStore } from '@/store';
import type { IStoreInfo } from '../../types/index';

// 输入框高度
const inputPxHeight = 84;
// 图片最大数
const maxCount = 9;
// 媒体区域高度，375设计图标准
const mediaAreaPxHeight = 279;

// 必须单独抽组件，否则setState会刷新整个页面
const InputComponent: React.FC<{ onFocus: any; onBlur: any; onConfirm: any }> = React.memo(
  ({ onFocus, onBlur, onConfirm }) => {
    const [localVal, setLocal] = useState('');

    const childConfirm = e => {
      onConfirm(e.detail.value);
      setLocal('');
    };

    return (
      <Input
        type="text"
        value={localVal}
        className="px-4 bg-white border border-solid w-278 border-F4F5F7 rounded-4"
        onInput={e => {
          const val = e.detail.value;
          setLocal(val);
          return val;
        }}
        onFocus={onFocus}
        onBlur={onBlur}
        onConfirm={e => childConfirm(e)}
        confirmType="send"
        style={{ minHeight: 40 }}
        adjustPosition={false}
      />
    );
  },
);

// 操作区域
const ChatActionItem: React.FC<{
  actionTitle: string;
  icon: string;
  onActionItemClick: any;
  showMarRight: boolean;
}> = ({ actionTitle, icon, onActionItemClick, showMarRight = false }) => {
  return (
    <View
      className={classNames('flex flex-col items-center', showMarRight ? 'mr-28' : 'mr-0')}
      onClick={() => onActionItemClick()}
    >
      <View className="flex flex-row items-center justify-center w-64 h-64 bg-white rounded-4 ">
        <SvgImage name={icon} className="w-full h-full" />
      </View>
      <View className="mt-12">
        <Text className="font-medium text-2C2A2D text-14">{actionTitle}</Text>
      </View>
    </View>
  );
};

const Footer: React.FC<{
  goodsCardShow: boolean;
  orderCardShow: boolean;
  getContentHeight: any;
  changeBottomId: any;
  onCloseCard: any;
  storeInfo: IStoreInfo;
  openGoodsModal: any;
  openOrderModal: any;
}> = React.memo(
  ({
    orderCardShow,
    goodsCardShow,
    getContentHeight,
    changeBottomId,
    onCloseCard,
    storeInfo,
    openGoodsModal,
    openOrderModal,
  }) => {
    const [mediaShow, setMediaShow] = useState(false);
    const [andSafeShow, setAndSafeShow] = useState(false);
    const { containerHeight } = useScrollViewHook();
    const userStore = useUserStore();
    const { RESULTS, checkImageLibary, checkCameraLibary, openSettings } = usePhonePermisson();
    const { keyboardHeight, memoKeyBoardHeight, focus, changeFocus, setKeyboardHeight } =
      useKeyBoardHook();
    const updateOneMessage = useMessageStore(state => state.updateOneMessage);

    // 屏幕高度-底部聊天输入框高度-状态栏高度
    // 小程序containerHeight不包括底部安全距离，而RN包括
    useEffect(() => {
      // 标题栏+底部输入框的高度
      let newMediaAreaPxHeight = mediaShow && !focus.current ? mediaAreaPxHeight : 0;
      // 商品卡片高度
      const goodsCardHeight = goodsCardShow || orderCardShow ? 96 : 0;
      const noContentPxHeight =
        px2pix(inputPxHeight + newMediaAreaPxHeight + goodsCardHeight, 1) + keyboardHeight;
      // 防止安卓输入框被键盘阻挡
      const andoridSafeDis = andSafeShow ? 34 : 0;
      const contentPxHeight = containerHeight - noContentPxHeight - andoridSafeDis;
      getContentHeight(contentPxHeight);
      // 延迟为了顶起底部聊天内容
      setTimeout(() => {
        changeBottomId();
      });
    }, [
      containerHeight,
      mediaShow,
      focus,
      keyboardHeight,
      goodsCardShow,
      orderCardShow,
      andSafeShow,
    ]);

    const { params }: any = Taro.useRouter();

    const checkPhonePermission = async sourceType => {
      if (isRN) {
        let res;
        if (sourceType === 'album') {
          res = await checkImageLibary();
        } else if (sourceType === 'camera') {
          res = await checkCameraLibary();
        }
        if ([RESULTS.GRANTED, RESULTS.DENIED].includes(res)) {
          return true;
        }
        return false;
      } else {
        return true;
      }
      return true;
    };

    const handleChangeChooseImage = async sourceType => {
      try {
        const pass = await checkImagePermissionAndroid(sourceType === 'camera' ? 0 : 1);
        if (!pass) {
          return;
        }

        if (await checkPhonePermission(sourceType)) {
          // RN暂时不对外开放视频
          const mediaTypeList = isRN ? ['image'] : ['image', 'video'];
          const res = await Taro.chooseMedia({
            count: maxCount, // 选择一张图片
            mediaType: mediaTypeList as any, // 允许选择图片和视频
            sizeType: ['original', 'compressed'], // 可以选择原图或压缩图
            sourceType: [sourceType], // 可以从相册或相机获取
            camera: 'back', // 相机使用后置摄像头，可根据需求修改为'front'（前置）
          });
          if (res.tempFiles.length > 0) {
            // res.tempFilePaths[0] 是选中的图片路径
            res.tempFiles?.forEach(async (temFile: any) => {
              console.log('temFile::', temFile);
              const { size, fileType, tempFilePath, path } = temFile;
              // 上传图片和视频
              const { url, id } = await uploadFile(isRN ? path : tempFilePath);
              console.log('url:', url, id);
              if (fileType.startsWith('image')) {
                const imageInfo = isRN
                  ? { width: temFile.width, height: temFile.height }
                  : await Taro.getImageInfo({ src: tempFilePath });
                const { width, height } = imageInfo;
                const imageMsg: { image: PicBaseInfo } = {
                  image: { uuid: `${id}`, type: 'image', size, width, height, url },
                };
                onSubmitMediaInfo(imageMsg);
              }

              if (fileType.startsWith('video')) {
                const { thumbTempFilePath, duration = 0 } = temFile;
                // 上传视频缩略图
                const { url: snapshotUrl, id: snapshotUUID } = await uploadFile(thumbTempFilePath);
                console.log('uploadFile123', snapshotUrl, snapshotUUID);
                const snapshotImageInfo = isRN
                  ? { width: temFile.width, height: temFile.height }
                  : await Taro.getImageInfo({ src: thumbTempFilePath });
                const { width, height } = snapshotImageInfo;
                const videoMsg = {
                  video: {
                    duration: Math.floor(duration),
                    videoUrl: url,
                    snapshotUrl,
                    videoUUID: String(id),
                    videoSize: size,
                    snapshotUUID: String(snapshotUUID),
                    snapshotSize: Math.floor(size / 10),
                    width,
                    height,
                  },
                };
                onSubmitMediaInfo(videoMsg);
              }
            });
          }
        } else {
          Taro.showModal({
            title: '提示',
            content: '当前权限已关闭，是否前往设置', // 内容
            confirmText: '确定',
            confirmColor: '#007AFF',
            cancelText: '取消',
            success(result) {
              if (result.confirm) {
                openSettings();
              }
            },
          });
        }
      } catch (error) {
        console.error('选择图片错误：', error);
      }
    };

    const sendCustomerMsg = () => {
      sendMessage({ recvID: params.receiveId });
    };

    const actionList = [
      {
        id: 1,
        title: '相册',
        icon: 'svg_im_photo',
        onClick: () => {
          handleChangeChooseImage('album');
        },
      },
      {
        id: 2,
        title: '拍摄',
        icon: 'svg_im_takephone',
        onClick: () => {
          handleChangeChooseImage('camera');
        },
      },
      {
        id: 3,
        title: '商品',
        icon: 'svg_im_goods',
        onClick: () => {
          openGoodsModal();
        },
      },
      {
        id: 4,
        title: '订单',
        icon: 'svg_im_order',
        onClick: () => {
          openOrderModal();
        },
      },
    ];

    const handleFocus = () => {
      if (memoKeyBoardHeight) setKeyboardHeight(memoKeyBoardHeight);
      changeFocus(true);
      if (isRN && isAndroid() && !mediaShow) setAndSafeShow(true);
      changeBottomId();
      onCloseCard();
    };

    const handleBlur = () => {
      changeFocus(false);
      if (isRN && isAndroid() && !mediaShow) setAndSafeShow(false);
      setKeyboardHeight(0);
    };

    const openMediaArea = () => {
      setMediaShow(!mediaShow);
      handleBlur();
    };

    const onSubmitMediaInfo = async confirmParams => {
      const ossMessageRes = await sendMessageNotOss({ recvID: params.receiveId, ...confirmParams });
      console.log('ossMessageRes:', ossMessageRes);
      if (ossMessageRes) {
        await updateOneMessage(ossMessageRes, true);
      }
    };

    const onSubmitEditing = async confirmParams => {
      const sendMessageRes = await sendMessage({
        recvID: params.receiveId,
        ...confirmParams,
        offlinePushInfo: {
          title: userStore.userInfo?.username,
          desc: confirmParams.text,
          iOSPushSound: 'default',
          iOSBadgeCount: true,
          operatorUserID: userStore.userInfo?.userid,
          ex: '扩展字段',
        },
      });
      if (sendMessageRes) {
        await updateOneMessage(sendMessageRes, true);
        setMediaShow(false);
        changeFocus(false);
        changeBottomId();
      }
    };

    const openPhone = () => {
      if (!storeInfo.contactPhone) {
        Taro.showToast({ icon: 'none', title: '对方暂未提供联系电话' });
        return;
      }
      Taro.makePhoneCall({ phoneNumber: storeInfo.contactPhone as any });
    };

    return (
      <View
        className="box-border w-full bg-F0F2F6 border-t-1px "
        style={{ borderColor: '#D7D7D7' }}
      >
        <View className="w-full h-84 bg-F0F2F6">
          <View
            className={classNames(
              'box-border flex flex-row items-center justify-between w-full px-16 py-8',
              'h-55',
            )}
          >
            <View className="w-24 h-24 mr-11" onClick={openPhone}>
              <SvgImage name="svg_im_phone" className="w-24 h-24" />
            </View>
            <InputComponent
              onFocus={() => handleFocus()}
              onBlur={handleBlur}
              onConfirm={val => {
                onSubmitEditing({ text: val });
              }}
            />
            <View className="w-24 h-24 ml-11" onClick={openMediaArea}>
              <SvgImage name="svg_im-chat-plus" className="w-24 h-24" />
            </View>
          </View>
        </View>
        {/* 防止键盘遮挡 */}
        {andSafeShow && <View className="w-full h-34 bg-F0F2F6"></View>}

        {mediaShow && (
          <View className={classNames('box-border w-full px-20 py-20 ', 'h-279')}>
            <View className="flex flex-row items-center w-full">
              {actionList.map((item, index) => {
                return (
                  <ChatActionItem
                    key={item.id}
                    actionTitle={item.title}
                    icon={item.icon}
                    showMarRight={index !== actionList.length - 1}
                    onActionItemClick={item.onClick}
                  />
                );
              })}
            </View>
            <View className="flex flex-row items-center justify-between w-full h-28 mt-126">
              {/* <Image src={IMChatEmojiSvg} className="w-24 h-24 " svg />
                <Image src={IMChatRecordingSvg} className="w-19 h-28" svg /> */}
            </View>
          </View>
        )}
      </View>
    );
  },
);

export default Footer;
