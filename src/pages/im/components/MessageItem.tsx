/*
 * @Author: bruce
 * @Date: 2024-08-03 17:42:39
 * @FilePath: /seek-fish-taro/src/pages/im/components/MessageItem.tsx
 * @Description:
 */
import React, { useState } from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import classNames from 'classnames';
import { navigateTo } from '@/utils/router';
import { formatTimeAgo } from '@/utils/index';
import type { IGlobalComponent } from '@/types/global';
import { ConversationItem } from '@/libs/openim';
import { isImage } from '@/utils/tools';
import SFTextOverflow from '@/components/SFTextOverflow';
import { defaultAvatar } from '@/pages/user/utils/constant';
import SFImage from '@/components/SFImage';
import type { IGoods } from './types';
import { useImChat } from '../hooks/useImChat';

interface IExtendConversationItem extends ConversationItem {
  isSys: boolean;
}

interface IMessageItemProps {
  conversationItem: IExtendConversationItem; // 商品数据
  onSetActiveTab?: any;
  className?: any;
  style?: any;
}

const MessageItem: React.FC<IMessageItemProps> = ({
  conversationItem,
  onSetActiveTab,
  className,
  style,
}) => {
  const handleClick = () => {
    onSetActiveTab(conversationItem);
  };

  const containerClass = classNames(
    'box-border flex flex-row w-full px-16 py-12 bg-white shrink-0 border-b-1px tap-white',
    className,
  );
  const getLastMsg = (lastMsgJsonString: string) => {
    if (!lastMsgJsonString) return '';
    let text = '';
    const parseLastMsg = JSON.parse(lastMsgJsonString);
    const { textElem = '', pictureElem = '', videoElem = '', customElem } = parseLastMsg;
    if (textElem) {
      text = textElem?.content;
    } else if (pictureElem) {
      text = '[图片消息]';
    } else if (videoElem) {
      text = '[视频消息]';
    } else if (customElem) {
      text = customElem.data === 'goodsCard' ? '[商品消息]' : '[订单信息]';
    }
    return text;
  };

  return (
    <View
      className={containerClass}
      style={style}
      onClick={() => {
        handleClick();
      }}
    >
      <View className="relative w-48 mr-12">
        {!isImage(conversationItem.faceURL) && (
          <SFImage
            src={defaultAvatar}
            className="w-48 h-48 rounded-4"
            cdnWidth={48}
            mode="aspectFill"
          />
        )}
        {isImage(conversationItem.faceURL) && (
          <SFImage
            src={conversationItem.faceURL}
            className="w-48 h-48 rounded-4"
            cdnWidth={48}
            mode="aspectFill"
          />
        )}
        {conversationItem.unreadCount > 0 && (
          <View className="absolute w-10 h-10 rounded-full bottom-43 left-43 bg-FD4A4A"></View>
        )}
      </View>
      <View className="w-285">
        <View className="flex flex-row justify-between">
          <Text className="font-medium text-black text-16">{conversationItem.showName}</Text>
          <Text className="font-normal text-A7ADB2 text-12">
            {formatTimeAgo(conversationItem.latestMsgSendTime)}
          </Text>
        </View>
        <View className="w-full mt-8">
          {!conversationItem.isSys && (
            <SFTextOverflow
              content={getLastMsg(conversationItem.latestMsg)}
              line={1}
              className="w-full text-2C2A2D text-14"
            />
          )}
          {conversationItem.isSys && (
            <Text className="w-full text-2C2A2D text-14">{conversationItem.latestMsg}</Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default MessageItem;
