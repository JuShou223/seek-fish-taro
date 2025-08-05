/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/im/chat/index.tsx
 * @Description: 所有消息
 */
import { View } from '@tarojs/components';
import SFLayout from '@/layouts';
import { useCallback, useEffect, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { bottomSafeArea, bottomSafeAreaAll } from '@/utils/screen';
import { useGlobalEvent } from '@/libs/openim/useGlobalEvent';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useMessageStore } from '@/store/message';
import { useConversationStore } from '@/store/conversation';
import request from '@/utils/request';
import SvgImage from '@/components/base/SvgImage';
import { useUserStore } from '@/store/user';
import { sendMessage } from '@/libs/openim';
import BuyPanel from '@/pages/goods/detail/components/BuyPanel';
import { isRN } from '@/utils/platform';
import ChatContent from './components/ChatContent';
import GoodsCard from './components/GoodsCard';
import OrderCard from './components/OrderCard';
import Footer from './components/Footer';
import GoodsListPopup from './components/GoodsListPopup';
import OrderListPopup from './components/OrderListPopup';
import MorePopup from './components/MorePopup';
import type { IReportInfo, IStoreInfo } from '../types';
import { useGoods } from '../hooks/useGoods';
import { useOrder } from '../hooks/useOrder';
import { useGoodsStore } from '../hooks/useGoodsStore';

interface ITabItem {
  id: number;
  icon: string;
  label: string;
  isSvg: boolean;
  show: boolean;
}

interface ISourceItem {
  url: string;
  type: 'image' | 'video';
  poster: string;
}

let viewId = 0;

export default function IMChat() {
  const { containerHeight } = useScrollViewHook();
  const [scrollViewMaxHeight, setScrollViewMaxHeight] = useState<number>(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [reportInfo, setReportInfo] = useState<IReportInfo | null>(null);
  const [moreShow, setMoreShow] = useState<boolean>(false);
  const isInit = useRef(false);

  const { params }: any = Taro.useRouter();

  const {
    goodsList,
    curIndex,
    goodsListShow,
    detail,
    panelType,
    goodsCardShow,
    goodsId,
    goodsInfo,
    sortData: goodsSortData,
    useWy,
    hideBuyPanel,
    selectSku,
    onGetFavoriteList,
    handleTabChange,
    onScrollToLower,
    sendGoodsCard,
    setGoodsListShow,
    setGoodsCardShow,
    setUseWy,
  } = useGoods();

  const {
    orderList,
    curIndex: orderCurIndex,
    orderCardShow,
    orderListShow,
    orderInfo,
    transProp,
    sortData,
    onGetOrderList,
    handleTabChange: handleOrderTabChange,
    onScrollToLower: onOrderScrollToLower,
    goToOrderDetailPage,
    sendOrderCard,
    setOrderListShow,
    setOrderCardShow,
  } = useOrder();

  const { storeInfo, onGetStoreInfo } = useGoodsStore();

  const conversationStore = useConversationStore();
  const messageStore = useMessageStore();
  const userStore = useUserStore();

  const clearMessage = useMessageStore(state => state.clearMessage);
  const getCurConversation = useConversationStore(state => state.getCurConversation);
  const getHistoryMessageList = useMessageStore(state => state.getHistoryMessageListByReq);

  const getContentHeight = data => {
    console.log('🚀 ~ getContentHeight ~ data:', data, containerHeight);
    setScrollViewMaxHeight(data);
  };

  const initImMessageList = async () => {
    await getCurConversation(params.receiveId);
    const conversationID = useConversationStore.getState().currentConversation?.conversationID;
    console.log('当前会话conversationID:', conversationID);
    if (conversationID) getHistoryMessageList();
  };

  const onLoginIM = async () => {
    console.log('[SeekFish]: start login IM!');
    // 登录IM
    try {
      await initImMessageList();
    } catch (e) {
      console.error('🚀 ~ loginIM ~ e:', e);
    }
  };

  const changeBottomId = () => {
    setScrollTop(scrollTop + 100);
  };

  const handleCloseOrderCard = () => {
    setOrderCardShow(false);
  };

  useEffect(() => {
    onLoginIM();
    onGetStoreInfo();

    if (scrollTop <= 0) {
      setTimeout(() => {
        setScrollTop(999999);
      }, 300);
    }
    isInit.current = true;
    return () => {
      clearMessage();
    };
  }, []);

  const renderHeaderRight = () => {
    const openModal = () => {
      if (!storeInfo) return;
      setReportInfo({
        reporterUserId: userStore.userid, // 举报人用户ID
        reporterShopName: userStore.username,
        reportedUserId: storeInfo.userId, // 被举报人用户ID
        reportedShopName: storeInfo.storeName,
      });
      setMoreShow(true);
    };

    return (
      <View onClick={openModal}>
        <SvgImage name="svg_im_more" className="w-48 h-12" />
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: storeInfo?.storeName,
        leftIcon: 'back',
        titleIcon: '',
        onTitleIconClick: () => {},
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: renderHeaderRight(),
      }}
    >
      {isInit.current && (
        <View
          className="box-border w-full bg-F3F5F7"
          style={{ paddingBottom: bottomSafeAreaAll() }}
        >
          <ChatContent
            scrollViewMaxHeight={scrollViewMaxHeight}
            scrollTop={scrollTop}
            storeInfo={storeInfo as IStoreInfo}
            transProp={transProp}
            goToOrderDetailPage={goToOrderDetailPage}
          />
          {goodsCardShow && (
            <GoodsCard
              goodsInfo={goodsInfo}
              sendGoodsCard={val => {
                sendGoodsCard(val, changeBottomId);
              }}
              onClose={() => setGoodsCardShow(false)}
            />
          )}
          {orderCardShow && (
            <OrderCard
              orderInfo={orderInfo}
              transProp={transProp}
              onClose={handleCloseOrderCard}
              sendOrderCard={val => sendOrderCard(val, changeBottomId)}
            />
          )}
          <Footer
            orderCardShow={orderCardShow}
            goodsCardShow={goodsCardShow}
            onCloseCard={() => {
              setGoodsCardShow(false);
              setOrderCardShow(false);
            }}
            storeInfo={storeInfo as IStoreInfo}
            getContentHeight={getContentHeight}
            changeBottomId={changeBottomId}
            openGoodsModal={() => {
              onGetFavoriteList(curIndex, storeInfo);
            }}
            openOrderModal={() => {
              onGetOrderList(orderCurIndex);
            }}
          />
          <GoodsListPopup
            show={goodsListShow}
            goodsList={goodsList}
            onClose={() => setGoodsListShow(false)}
            curIndex={curIndex}
            sortData={goodsSortData}
            onChange={data => {
              handleTabChange(data, storeInfo);
            }}
            onSendGoodsMsg={data => {
              sendGoodsCard(data, changeBottomId);
              setGoodsListShow(false);
            }}
            selectSku={selectSku}
            onScrollToLower={() => onScrollToLower(storeInfo)}
          />
          <OrderListPopup
            show={orderListShow}
            orderList={orderList}
            onClose={() => setOrderListShow(false)}
            curIndex={orderCurIndex}
            sortData={sortData}
            onChange={handleOrderTabChange}
            onScrollToLower={onOrderScrollToLower}
            onSendOrderMsg={val => {
              sendOrderCard(val, changeBottomId);
              setOrderListShow(false);
            }}
          />
          <MorePopup
            show={moreShow}
            reportInfo={reportInfo as IReportInfo}
            onClose={() => setMoreShow(false)}
          />
          <BuyPanel
            panelType={panelType}
            detail={detail}
            hideBuyPanel={hideBuyPanel}
            onSendGoodsMsg={data => {
              sendGoodsCard(data, changeBottomId);
            }}
            useWy={useWy}
            onUseWyChange={setUseWy}
          />
        </View>
      )}
    </SFLayout>
  );
}
