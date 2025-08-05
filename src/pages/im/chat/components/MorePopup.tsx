/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/MorePopup.tsx
 * @Description: 更多弹窗
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SFSort from '@/components/SFSort';
import classNames from 'classnames';
import SFTextOverflow from '@/components/SFTextOverflow';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';
import type { IReportInfo } from '../../types';

interface IMorePopupProps {
  show: boolean;
  reportInfo: IReportInfo;
  onClose?: any;
}

const GoodsListPopup: React.FC<IMorePopupProps> = ({ show = false, reportInfo, onClose }) => {
  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(240, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const actionList = [
    {
      id: 1,
      title: '举报',
      icon: 'svg_im_warn',
      onClick: () => {
        const { reporterUserId, reporterShopName, reportedUserId, reportedShopName } = reportInfo;
        onClose();
        navigateTo({
          url: `/pages/im/tipoff/index?reporterUserId=${reporterUserId}&reporterShopName=${reporterShopName}&reportedUserId=${reportedUserId}&reportedShopName=${reportedShopName}`,
        });
      },
    },
  ];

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
          <SvgImage name={icon} className="w-36 h-36" />
        </View>
        <View>
          <Text className="font-medium text-2C2A2D text-14">{actionTitle}</Text>
        </View>
      </View>
    );
  };

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View className={classNames('box-border w-full px-20 py-20 h-120sss')}>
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
      </View>
    </FloatLayout>
  );
};

export default React.memo(GoodsListPopup);
