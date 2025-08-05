/*
 * @Date: 2025-08-05 10:30:44
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-05 11:03:38
 * @Description:
 */
import React, { useState, useCallback, useEffect } from 'react';
import { View, ScrollView, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { isWeapp, isRN } from '@/utils/platform';
import request from '@/utils/request';
import { useAppStore } from '@/store/app';
import SFLayout from '@/layouts';
import { showError, showSuccess } from '@/utils/toast';
import BidModal from './components/BidModal';
import BiddingHeader from './components/BiddingHeader';
import BiddingImageSection from './components/BiddingImageSection';
import BiddingInfo from './components/BiddingInfo';
import BiddingDescription from './components/BiddingDescription';
import BiddingRecords from './components/BiddingRecords';
import BiddingNotice from './components/BiddingNotice';
import BiddingActions from './components/BiddingActions';
import BiddingRecordsModal from './components/BiddingRecordsModal';

interface BidDetail {
  id: number;
  goodsName: string;
  spuImageUrl: string;
  skuCode: string;
  startPrice: number;
  currentPrice: number;
  startTime: string;
  endTime: string;
  endTimeType: number;
  viewCount: number;
  biddingCount: number;
  biddingDesc: string;
  incrementAmount: number;
  logList: GoodsBiddingLogResult[];
}

interface GoodsBiddingLogResult {
  id: number;
  createdTime: string;
  nickname: string;
  avatarUrl: string;
  biddingPrice: number;
}

interface BidDetailApiResponse {
  id: number;
  goodsName: string;
  spuImageUrl: string;
  skuCode: string;
  startPrice: number;
  currentPrice: number;
  startTime: string;
  endTime: string;
  endTimeType: number;
  viewCount: number;
  biddingCount: number;
  biddingDesc: string;
  incrementAmount: number;
  logList: GoodsBiddingLogResult[];
}

const TopMargin = isWeapp ? 0 : 16;

const TaroBidDetail = () => {
  const [bid, setBid] = useState<BidDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [allowInnerScroll, setAllowInnerScroll] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);
  const [bidLogs, setBidLogs] = useState<GoodsBiddingLogResult[]>([]);
  const [logLoading, setLogLoading] = useState(false);
  const [showBiddingModal, setShowBiddingModal] = useState(false);

  const router = useRouter();
  const { id } = router.params;
  const { statusBarHeight, navigationHeight, updateStatus } = useAppStore(state => state);

  useEffect(() => {
    const systemInfo = Taro.getSystemInfoSync();
    const height = systemInfo.statusBarHeight || 0;
    if (statusBarHeight !== height) {
      updateStatus({ statusBarHeight: height });
    }

    const navHeight = height + 36 + TopMargin;
    if (navigationHeight !== navHeight) {
      updateStatus({ navigationHeight: navHeight });
    }
  }, []);

  /** 请求接口 */
  const initData = useCallback(async () => {
    if (!id) {
      showError('竞拍 ID 不存在');
      return;
    }
    try {
      setLoading(true);
      const res = await request.post<BidDetailApiResponse>('goods-service/bidding/detail', {
        id,
      });
      const d = res?.res;
      if (!d) {
        showError('竞拍详情数据为空');
        return;
      }
      setBid(d);

      // 小程序显示分享按钮
      if (isWeapp) {
        Taro.showShareMenu({
          showShareItems: ['shareAppMessage'],
        });
      }
    } catch (error) {
      console.error(error);
      showError('加载竞拍详情失败');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchBidLogs = useCallback(async () => {
    if (!id) return;
    try {
      setLogLoading(true);
      const { res } = await request.post('goods-service/bidding/log/page', {
        id,
      });
      const records = res?.records || [];
      setBidLogs(records);
    } catch (err) {
      console.error(err);
      showError('加载竞拍记录失败');
    } finally {
      setLogLoading(false);
    }
  }, [id]);

  useEffect(() => {
    initData();
  }, [initData]);

  const { windowHeight } = Taro.getSystemInfoSync();
  const HEADER_HEIGHT = 384;
  const MARGIN_HEIGHT = 24;
  const BOTTOM_HEIGHT = 81;
  const MODAL_MAX_HEIGHT = windowHeight * 0.6;
  const SCROLL_HEIGHT = windowHeight - 80 + MARGIN_HEIGHT - BOTTOM_HEIGHT;
  const MODAL_Header_HEIGHT = 61;

  const unit = (value: number) => {
    if (isRN) return value;
    if (isWeapp) return `${value}px`;
    return value;
  };

  const modalMaxHeightStyle = unit(MODAL_MAX_HEIGHT);
  const scrollHeightStyle = unit(SCROLL_HEIGHT);
  const headerHeightStyle = unit(HEADER_HEIGHT);
  const marginStyle = unit(-MARGIN_HEIGHT);
  const bottomHeightStyle = unit(BOTTOM_HEIGHT);
  const windowHeightStyle = unit(windowHeight);
  const modalHeaderStyle = unit(MODAL_Header_HEIGHT);

  const handleOuterScroll = useCallback(
    e => {
      let scrollTop = 0;
      let scrollHeight = 0;
      let clientHeight = 0;

      if (isRN && e?.nativeEvent?.contentOffset) {
        scrollTop = e.nativeEvent.contentOffset.y;
        scrollHeight = e.nativeEvent.contentSize.height;
        clientHeight = windowHeight;
      } else {
        scrollTop = e.detail.scrollTop;
        scrollHeight = e.detail.scrollHeight;
        clientHeight = windowHeight;
      }

      const atBottom = scrollTop + clientHeight >= scrollHeight - 10;
      if (atBottom && !allowInnerScroll) {
        setAllowInnerScroll(true);
      } else if (!atBottom && allowInnerScroll) {
        setAllowInnerScroll(false);
      }
    },
    [allowInnerScroll],
  );

  const onContactService = () => {
    // navigateTo({
    //   url: `/pages/im/chat/index?receiveId=${detail?.storeDTO?.userId}&goodsId=${detail?.id}`,
    // });
  };

  const onPreBid = () => {};

  const handleShowMoreBids = () => {
    setShowBidModal(true);
    fetchBidLogs();
  };

  const handleCloseBidModal = () => {
    setShowBidModal(false);
  };

  const onBidNow = () => {
    setShowBiddingModal(true);
  };

  /** 关闭弹窗 */
  const handleCloseBiddingModal = () => {
    setShowBiddingModal(false);
  };

  if (loading || !bid) {
    return (
      <View className="w-full h-screen flex items-center justify-center">
        <Text className="text-gray-500">加载中...</Text>
      </View>
    );
  }
  const now = Date.now();
  const start = new Date(bid.startTime).getTime();
  const end = new Date(bid.endTime).getTime();

  let actionText = '预约竞拍';
  let actionHandler = onPreBid;

  if (now >= start && now < end) {
    actionText = '立即出价';
    actionHandler = onBidNow;
  } else if (now >= end) {
    actionText = '已结束';
    actionHandler = () => {
      setShowBiddingModal(true);
    };
  }
  const renderContent = () => {
    return (
      <View
        className="bg-gray-50 relative"
        style={{ paddingTop: headerHeightStyle, paddingBottom: isWeapp ? bottomHeightStyle : 0 }}
      >
        {/* 顶部主图 */}
        <BiddingImageSection imageUrl={bid.spuImageUrl} height={headerHeightStyle} />

        {/* 内容区域 */}
        <ScrollView
          className="bg-white rounded-t-20 relative z-10"
          style={{ height: scrollHeightStyle, marginTop: marginStyle }}
          nestedScrollEnabled
          scrollY={allowInnerScroll}
          scrollEnabled={isRN ? allowInnerScroll : undefined}
        >
          <BiddingInfo
            goodsName={bid.goodsName}
            viewCount={bid.viewCount}
            currentPrice={bid.currentPrice}
            startPrice={bid.startPrice}
            skuCode={bid.skuCode}
            startTime={bid.startTime}
            endTime={bid.endTime}
            biddingCount={bid.biddingCount}
          />

          <View className="px-16">
            <BiddingDescription description={bid.biddingDesc} />

            <BiddingRecords records={bid.logList || []} onShowMore={handleShowMoreBids} />

            <BiddingNotice bottomHeight={bottomHeightStyle} />
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <SFLayout showNavigation={false} className="h-screen w-screen relative">
      {/* 导航栏 */}
      <BiddingHeader statusBarHeight={statusBarHeight} />

      <ScrollView
        scrollY={!showBidModal}
        onScroll={handleOuterScroll}
        scrollEventThrottle={16}
        style={{ height: windowHeightStyle }}
        className="relative w-full bg-gray-50"
        nestedScrollEnabled
        scrollEnabled={!showBidModal}
      >
        {renderContent()}
      </ScrollView>
      {/* 底部操作栏 */}
      <BiddingActions
        height={bottomHeightStyle}
        actionText={actionText}
        onContactService={onContactService}
        onAction={actionHandler}
      />
      {/* 竞拍记录弹窗 */}
      <BiddingRecordsModal
        isOpen={showBidModal}
        records={bidLogs}
        loading={logLoading}
        modalMaxHeight={modalMaxHeightStyle}
        modalHeaderHeight={modalHeaderStyle}
        onClose={handleCloseBidModal}
      />

      {/* 出价弹窗组件 */}
      <BidModal
        isOpen={showBiddingModal}
        selectedItem={bid}
        onConfirm={() => {
          initData(); // 出价成功后刷新数据
          handleCloseBiddingModal();
        }}
        onClose={handleCloseBiddingModal}
      />
    </SFLayout>
  );
};

export default TaroBidDetail;
