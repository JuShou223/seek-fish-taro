import { IGlobalComponent } from '@/types/global';
import { View, Text, Image } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import request from '@/utils/request';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { navigateTo } from '@/utils/router';
import { SELLER_INFO } from '../type';
import MoreInfoPanel from './MoreInfoPanel';
import MoreOperationPanel from './MoreOperationPanel';

interface IProps extends IGlobalComponent {
  clickSearch: () => void;
  openUnlinkConfirm: () => void;
}

const StoreHeader: React.FC<IProps> = ({ clickSearch, openUnlinkConfirm }) => {
  const [sellerInfo, setSellerInfo] = useState(SELLER_INFO);
  const [showMoreInfoPanel, setShowMoreInfoPanel] = useState(false);
  const [showMoreOperationPanel, setShowMoreOperationPanel] = useState(false);

  const getSellerInfo = async () => {
    const { err, res } = await request.post('member-service/sellerInfo/getCurrentSellerInfo', {});
    if (!err && res) {
      setSellerInfo({
        xianYuShopName: res.xianYuShopName || '',
        xianYuExpireTime: res.xianYuExpireTime || '',
        id: res.id || '',
      });
    }
  };

  const handleMoreInfoPanelOpen = () => {
    setShowMoreInfoPanel(true);
  };
  const handleMoreInfoPanelClose = () => {
    setShowMoreInfoPanel(false);
  };

  const handleMoreOperationPanelOpen = () => {
    setShowMoreOperationPanel(true);
  };
  const handleMoreOperationPanelClose = () => {
    setShowMoreOperationPanel(false);
  };

  useEffect(() => {
    getSellerInfo();
  }, []);

  return (
    <View>
      <View className="relative w-full h-97 min-h-97 overflow-hidden">
        <SvgImage name="svg_xianyu_header_bg" className="w-full h-full" />
        <Image
          className="absolute w-100 h-100 opacity-20 -top-10 -right-24"
          src="https://static.wuyushepin.com/static/img/0117-FuloVM.png"
        />
        <View className="absolute top-0 left-0 w-full h-full flex flex-row justify-center items-center">
          <SvgImage name="svg_xianyu_logo" className="w-48 h-48 ml-16" />
          <View className="flex flex-col justify-between min-h-50 ml-8" style={{ flex: 1 }}>
            <View className="flex flex-row items-center">
              <Text className="text-16 leading-16 font-semibold text-2C2A2D">
                {sellerInfo.xianYuShopName}
              </Text>
              <View onClick={handleMoreInfoPanelOpen}>
                <SvgImage name="svg_xianyu_info" className="w-14 h-14 min-w-14 min-h-14 ml-8" />
              </View>
            </View>
            <View>
              <Text className="text-12 text-2C2A2D font-normal">开通商品类目 奢品</Text>
            </View>
          </View>
          <View className="flex flex-row items-center mr-16 pb-20 ml-10">
            <View onClick={clickSearch}>
              <SvgImage name="svg_xianyu_search" className="w-26 h-26 ml-16" />
            </View>
            <View onClick={handleMoreOperationPanelOpen} className="p-5 ml-12">
              <SvgImage name="svg_xianyu_more" className="w-18 h-18" />
            </View>
          </View>
        </View>
        <MoreInfoPanel
          isOpened={showMoreInfoPanel}
          onClose={handleMoreInfoPanelClose}
          sellerInfo={sellerInfo}
        />
        <MoreOperationPanel
          isOpened={showMoreOperationPanel}
          onClose={handleMoreOperationPanelClose}
          sellerInfo={sellerInfo}
          openUnlinkConfirm={openUnlinkConfirm}
        />
      </View>
      {sellerInfo?.id && !sellerInfo?.xianYuExpireTime && (
        <View
          className="h-32 min-h-32 w-full mt-12 flex flex-row justify-between items-center"
          style={{ backgroundColor: 'rgba(248,191,130,0.2)' }}
        >
          <Text className="ml-18 text-12 font-normal" style={{ color: '#FF5722' }}>
            店铺授权已到期
          </Text>
          <View
            className="flex flex-row px-10 py-4 mr-10 rounded-14"
            style={{ backgroundColor: '#FF5722' }}
            onClick={() => navigateTo({ url: '/pages/workspace/xianyu/bind/index' })}
          >
            <Text className="text-white text-10">重新绑定</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(StoreHeader);
