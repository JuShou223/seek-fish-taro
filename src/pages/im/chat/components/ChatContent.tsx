/*
 * @Author: bruce
 * @Date: 2024-10-09 08:13:01
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/ChatContent.tsx
 * @Description:
 */
import { View, Text, Image, Input, Textarea, ScrollView, Video } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import { useMessageStore } from '@/store/message';
import { useUserStore } from '@/store';
import { useEventBus } from '@/libs/eventBus';
import ChatMessageItem from './MessageItem';
import type { IStoreInfo } from '../../types/index';

const ChatContent: React.FC<{
  scrollViewMaxHeight: number;
  scrollTop: number;
  storeInfo: IStoreInfo;
  transProp: any;
  goToOrderDetailPage: any;
}> = ({ scrollViewMaxHeight, scrollTop, storeInfo, transProp, goToOrderDetailPage }) => {
  const { params }: any = Taro.useRouter();
  const messageStore = useMessageStore();
  const userStore = useUserStore();

  const getHistoryMessageList = useMessageStore(state => state.getHistoryMessageListByReq);
  const pushNewMessage = useMessageStore(state => state.pushNewMessage);

  const onScrollToLower = () => {
    console.log('onScrollToLower');
  };

  const onScrollToUpper = () => {
    if (messageStore.hasMore) {
      console.log('onScrollToUpper');
      getHistoryMessageList(messageStore.hasMore);
    }
  };

  useEventBus('receive-new-message', ({ list }) => {
    list.forEach(msgItem => {
      pushNewMessage(msgItem);
    });
  });

  return (
    <ScrollView
      className="w-full "
      scrollY
      enhanced
      showScrollbar={false}
      // @ts-ignore
      showsVerticalScrollIndicator={false}
      onScrollToLower={onScrollToLower}
      onScrollToUpper={onScrollToUpper}
      scrollTop={scrollTop}
      style={{ height: scrollViewMaxHeight }}
    >
      <View className={classNames('box-border w-full px-16', `py-${16}`)}>
        {messageStore.historyMessageList.length > 0 &&
          messageStore.historyMessageList.map((item, index) => {
            return (
              <ChatMessageItem
                key={item.createTime}
                transProp={transProp}
                messageItem={item}
                routerParams={params}
                index={index}
                storeInfo={storeInfo}
                userStore={userStore}
                goToOrderDetailPage={goToOrderDetailPage}
              />
            );
          })}
      </View>
    </ScrollView>
  );
};

export default ChatContent;
