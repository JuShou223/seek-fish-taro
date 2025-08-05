/*
 * @Author: bruce
 * @Date: 2024-10-09 08:17:49
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/MessageItem/index.tsx
 * @Description:
 */
import { View, Text, Image, Input, Textarea, ScrollView, Video } from '@tarojs/components';
import React, { useMemo, useState } from 'react';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import { useMessageStore } from '@/store/message';
import { MessageItem } from '@/libs/openim/index';
import { navigateTo } from '@/utils/router';
import { isImage } from '@/utils/tools';
import { defaultAvatar } from '@/pages/user/utils/constant';
import SFImage from '@/components/SFImage';
import { formatTimeAgo } from '@/utils';
import { isRN } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';
import SFTextOverflow from '@/components/SFTextOverflow';

interface SfMessageItem extends MessageItem {
  faceURL?: string;
}

const AvatarComponent: React.FC<{
  faceURL: string;
  isMy: boolean;
  storeId: number;
  sellerId: number;
}> = React.memo(({ faceURL, isMy, storeId, sellerId }) => {
  const gotoShopPage = () => {
    if (!storeId) return;
    const urlStr = '/pages/goods/shop/index?id=';
    if (isMy) {
      navigateTo({ url: `${urlStr}${sellerId}` });
    } else {
      navigateTo({ url: `${urlStr}${storeId}` });
    }
  };

  return (
    <View onClick={() => gotoShopPage()}>
      {!isImage(faceURL) && (
        <SFImage
          src={defaultAvatar}
          className="w-48 h-48 rounded-4"
          cdnWidth={48}
          mode="aspectFill"
        />
      )}
      {isImage(faceURL) && (
        <SFImage src={faceURL} className="w-48 h-48 rounded-4" cdnWidth={48} mode="aspectFill" />
      )}
    </View>
  );
});

// 商品卡片消息
const GoodsCardMsg: React.FC<{ goodsInfo }> = React.memo(({ goodsInfo }) => {
  const handleClick = () => {
    navigateTo({
      url: `/pages/goods/detail/index?id=${goodsInfo.id}`,
    });
  };

  console.log('GoodsCardMsg', goodsInfo);

  return (
    <View className="box-border p-12 bg-white w-240 rounded-8" onClick={handleClick}>
      {goodsInfo && (
        <View className="w-full ">
          <View className="flex flex-row">
            <View className="w-64 h-64 mr-8">
              <SFImage
                src={goodsInfo.spuImage}
                className="w-64 h-64 rounded-4"
                cdnWidth={64}
                mode="aspectFill"
              />
            </View>
            <View className="flex flex-col justify-between w-130">
              <SFTextOverflow
                content={`${goodsInfo.goodsName}`}
                line={1}
                className="w-130 text-2C2A2D text-12"
                style={{ width: 130, color: '#2C2A2D', fontSize: 12 }}
              />
              <View className="flex flex-row items-center justify-between w-full">
                <View className="flex flex-row items-center">
                  <Text className="mr-2">¥</Text>
                  <Text>{goodsInfo.marketPrice}</Text>
                </View>
              </View>
            </View>
          </View>
          <View className="flex flex-row justify-end w-full">
            <View className="flex flex-row items-center justify-center w-32 h-19 rounded-4 bg-F8BF82">
              <Text className="text-2C2A2D text-10">查看</Text>
            </View>
          </View>
        </View>
      )}
      {!goodsInfo && (
        <View>
          <View className="flex flex-row h-64">
            <View className="flex flex-row items-center justify-center w-64 h-full mr-8 bg-F3F5F7">
              <SvgImage name="svg_im_chat_error_emoij" className="w-32 h-32" />
            </View>
            <View className="flex flex-col justify-between h-full w-130 ">
              <View className="font-medium text-2C2A2D text-12">很抱歉</View>
              <View className="flex flex-row items-center justify-between w-full">
                <Text className="text-12 text-6A6A6A">发送失败，请重新发送</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
});

// 订单卡片消息
const OrderCardMsg: React.FC<{
  info: any;
  routerParams: any;
  transProp: any;
  goToOrderDetailPage: any;
}> = React.memo(({ info, routerParams, transProp, goToOrderDetailPage }) => {
  console.log('info', info);
  const newTansProp = useMemo(() => {
    return transProp?.orderNo ? transProp : { ...info };
  }, [info, transProp]);

  const handleClick = () => {
    goToOrderDetailPage(Number(newTansProp.orderPageType), { ...newTansProp, id: newTansProp.id });
  };

  return (
    <View className="box-border p-12 bg-white w-240 rounded-8" onClick={handleClick}>
      {newTansProp?.orderNo && (
        <View className="w-full">
          <View className="w-full mb-12">
            <Text className="text-10 text-2C2A2D">订单编号{newTansProp.orderNo}</Text>
          </View>
          <View className="box-border flex flex-row items-center p-4 mb-8 bg-F3F5F7 rounded-4">
            <View className="relative w-64 h-64 mr-8">
              {newTansProp.isWyb === 1 && (
                <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
                  <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
                </View>
              )}
              <SFImage
                src={newTansProp.skuPic}
                className="w-64 h-64 rounded-4"
                cdnWidth={64}
                mode="aspectFill"
              />
            </View>
            <View className="flex flex-col justify-between w-130">
              <View className="w-130 text-2C2A2D">
                <Text className="text-12">共{newTansProp.orderItemDtoList?.length}件商品</Text>
              </View>
              <View className="flex flex-row items-center justify-between w-full text-12 text-2C2A2D">
                <View className="flex flex-row items-center">
                  <Text className="mr-2">总金额</Text>
                  <Text> ¥{newTansProp.amount.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          </View>
          <View className="flex flex-row justify-end w-full">
            <View className="flex flex-row items-center justify-center w-32 h-19 rounded-4 bg-F8BF82">
              <Text className="text-2C2A2D text-10">查看</Text>
            </View>
          </View>
        </View>
      )}
      {!info && (
        <View>
          <View className="flex flex-row h-64">
            <View className="flex flex-row items-center justify-center w-64 h-full mr-8 bg-F3F5F7">
              <SvgImage name="svg_im_chat_error_emoij" className="w-32 h-32" />
            </View>
            <View className="flex flex-col justify-between h-full w-130 ">
              <View className="font-medium text-2C2A2D text-12">很抱歉</View>
              <View className="flex flex-row items-center justify-between w-full">
                <Text className="text-12 text-6A6A6A">发送失败，请重新发送</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
});

const MsgBodyItem: React.FC<{
  messageItem: SfMessageItem;
  isMy: boolean;
  routerParams: any;
  transProp: any;
  goToOrderDetailPage: any;
}> = React.memo(({ messageItem, isMy, routerParams, transProp, goToOrderDetailPage }) => {
  const { sendTime, pictureElem, videoElem, textElem, customElem } = messageItem;

  const previewImage = mediaInfo => {
    if (isRN && !mediaInfo?.videoUrl) {
      const imageList = useMessageStore.getState().previewImageList;
      // RN预览视频有点小问题
      let url = mediaInfo?.sourcePicture?.url;
      let inx = imageList.findIndex(imageItem => url === imageItem);
      if (inx < 0) return;
      Taro.previewImage({
        urls: imageList as any,
        current: url,
      });
    } else {
      const mediaList = useMessageStore.getState().previewMediaList;

      let url = mediaInfo?.sourcePicture?.url || mediaInfo?.videoUrl;
      let current = mediaList.findIndex(mediaItem => url === mediaItem.url) || 0;
      Taro.previewMedia({
        sources: mediaList as any,
        current,
      });
    }
  };

  const { windowWidth, windowHeight } = Taro.getSystemInfoSync();

  return (
    <>
      <Text className="mb-6 text-979797 text-12">{formatTimeAgo(sendTime)}</Text>
      {pictureElem && (
        <View onClick={() => previewImage(pictureElem)}>
          <SFImage
            key={messageItem.clientMsgID}
            style={{
              width:
                pictureElem.snapshotPicture.width > windowWidth
                  ? 120
                  : pictureElem.snapshotPicture.width,
              height:
                pictureElem.snapshotPicture.width > windowWidth
                  ? 120
                  : pictureElem.snapshotPicture.height,
            }}
            src={pictureElem.snapshotPicture.url}
            mode="aspectFill"
          />
        </View>
      )}
      {videoElem && (
        <View onClick={() => previewImage(videoElem)} className="relative">
          <SFImage
            key={videoElem.videoUUID}
            style={{
              width: videoElem.snapshotWidth > windowWidth ? 120 : videoElem.snapshotWidth,
              height: videoElem.snapshotWidth > windowWidth ? 120 : videoElem.snapshotHeight,
            }}
            src={videoElem.snapshotUrl}
            mode="aspectFill"
          />
          <View className="absolute top-0 bottom-0 left-0 right-0 flex flex-col items-center justify-center z-1">
            <SvgImage name="svg_im-chat-video-icon" className="w-32 h-32" />
          </View>
        </View>
      )}
      {textElem && (
        <View
          className={classNames(
            'box-border px-12 py-12  rounded-6',
            isMy ? 'bg-CCE7FE' : 'bg-white',
          )}
        >
          <Text className="text-2C2A2D text-16 ">{textElem.content}</Text>
        </View>
      )}
      {customElem && (
        <View>
          {customElem.data === 'goodsCard' && (
            <GoodsCardMsg goodsInfo={JSON.parse(customElem.extension)} />
          )}
          {customElem.data === 'orderCard' && (
            <OrderCardMsg
              transProp={transProp}
              info={JSON.parse(customElem.extension)}
              routerParams={routerParams}
              goToOrderDetailPage={goToOrderDetailPage}
            />
          )}
        </View>
      )}
    </>
  );
});

const ChatMessageItem: React.FC<{
  messageItem: SfMessageItem;
  index: number;
  storeInfo: any;
  userStore: any;
  routerParams: any;
  transProp: any;
  goToOrderDetailPage: any;
}> = React.memo(
  ({ messageItem, index, storeInfo, userStore, routerParams, transProp, goToOrderDetailPage }) => {
    const { isRead } = messageItem;
    return (
      <>
        <View id={`msg-${index}`}>
          {`${userStore.userInfo?.userid}` !== messageItem.sendID && (
            <View className="flex flex-row mb-8 w-280">
              <AvatarComponent
                faceURL={storeInfo?.storeLogo || messageItem.senderFaceUrl || ''}
                isMy={false}
                storeId={storeInfo?.id}
                sellerId={userStore.userInfo?.sellerId}
              />
              <View className="flex flex-col ml-16">
                <MsgBodyItem
                  transProp={transProp}
                  messageItem={messageItem}
                  isMy={false}
                  routerParams={routerParams}
                  goToOrderDetailPage={goToOrderDetailPage}
                />
              </View>
            </View>
          )}
          {`${userStore.userInfo?.userid}` === messageItem.sendID && (
            <View className="flex flex-row justify-end mt-8">
              <View className="flex flex-row justify-end w-280">
                <View className="flex flex-col items-end justify-end mr-16">
                  <MsgBodyItem
                    transProp={transProp}
                    messageItem={messageItem}
                    isMy
                    routerParams={routerParams}
                    goToOrderDetailPage={goToOrderDetailPage}
                  />
                  <Text
                    className={classNames('mt-4  text-12', isRead ? 'text-A7ADB2' : 'text-F8BF82')}
                  >
                    {isRead ? '已读' : '未读'}
                  </Text>
                </View>
                {userStore.userInfo && (
                  <AvatarComponent
                    faceURL={messageItem?.senderFaceUrl}
                    isMy
                    storeId={storeInfo?.id}
                    sellerId={userStore?.userInfo?.sellerId}
                  />
                )}
              </View>
            </View>
          )}
        </View>
      </>
    );
  },
);

export default ChatMessageItem;
