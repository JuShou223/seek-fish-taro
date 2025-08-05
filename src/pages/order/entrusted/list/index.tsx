/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/list/index.tsx
 * @Description: 受托订单
 */
import { View, Text, Image, ScrollView, Input } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import SFSort from '@/components/SFSort';
import { PAY_TYPE_ENUM, PURCHASE_ORDER_STATS_ENUM, type IBtnItem } from '@/pages/order/types/index';
import OrderSearchHeader from '@/pages/order/componnets/OrderSearchHeader';
import { getKeyByValue } from '@/utils/tools';
import SFPayPanel from '@/components/SFPayPanel';
import classNames from 'classnames';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useEventBus } from '@/libs/eventBus';
import SFListView from '@/components/SFListView';
import { isRN } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import FloatLayout from '@/components/base/FloatLayout';
import { navigateTo } from '@/utils/router';
import request from '@/utils/request';
import { PAGE_TYPE_ENUM } from '@/pages/order/types/index';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import TipsModal from './components/TipsModal';
import OrderListItem from './components/OrderListItem';
import { useOrderListHook } from '../../hooks/useOrderListHook';
import { useOrderPopupHook } from '../../hooks/useOrderPopupHook';
import {
  ENTRUSTED_ORDER_STATS_ENUM,
  IEntrustedOrderListItem,
  type IEntrustedGoodsItem,
} from '../types/index';

const tabStateInfo = {
  '0': '',
  '1': ENTRUSTED_ORDER_STATS_ENUM.Unsettled,
  '2': ENTRUSTED_ORDER_STATS_ENUM.Settled,
  '3': ENTRUSTED_ORDER_STATS_ENUM.Cancelled,
};

// 输入框高度
const inputPxHeight = 36;
// tab区域高度
const tabListPxHeight = 40;
const entrustedContent =
  '寄售商品只有指定管理方时，由管理方安排结算。若指定了受托方，则由最新的受托方安排结算。寄售商品若在物鱼店铺售出时，该订单将在物鱼完成卖家结算后，系统将自动创建待结算的受托订单。';

export default function OrderList() {
  const [curIndex, setCurIndex] = useState(0);
  const [init, setInit] = useState(false);
  const [sortInit, setSortInit] = useState(false);
  const [selectOrderItem, setSelectOrderItem] = useState<any>({});
  const [tipsShow, setTipsShow] = useState(false);
  const clickedBtn = useRef<IBtnItem | null>(null);
  const [list, setList] = useState<IEntrustedOrderListItem[]>([]);
  // 下拉底部加载更多
  const [total, setTotal] = useState(0);
  const pageNo = useRef(1);
  const orderNo = useRef('');
  const orderState = useRef('');
  const [refreshing, setRefreshing] = useState(false);
  const hasMore = useMemo(() => list.length < total, [list, total]);
  const [sortData, setSortData] = useState<
    {
      title: string;
      count: number | string;
      type: number;
    }[]
  >([]);

  const { showPayPoup, handleOpenPayPopup, handleClosePayPopup } = useOrderPopupHook();
  const { containerHeight } = useScrollViewHook();
  const { params, path }: any = Taro.useRouter();

  // 前端更新受托订单列表状态
  const refreshOrderList = async (refreshParams: any) => {
    if (!refreshParams) return;
    const { commissionOrderNo } = refreshParams;
    const { res, err }: any = await request.get<any>('trade-service/commissionOrder/info', {
      commissionOrderNo,
    });
    if (!err && res) {
      let newOrderList = list.map(item => {
        let newItem = item;
        if (commissionOrderNo === item.commissionOrderNo) {
          const {
            commissionOrderItemDtoList,
            orderState: detailOrderState,
            orderStateName,
            goodsAmount,
            payAmount,
            quantity,
          } = res;
          newItem = {
            ...newItem,
            commissionOrderItemDtoList,
            orderState: detailOrderState,
            orderStateName,
            goodsAmount,
            payAmount,
            quantity,
          };
        }
        return newItem;
      });
      setList([...newOrderList]);
      getListLength();
    }
  };

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      initOrderList();
    }
  };

  const topHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() ? bottomSafeArea() : 34;
    // 往上移动的距离
    const topMargin = isRN ? -34 : 0;
    return px2pix(inputPxHeight + tabListPxHeight, 1) + bottomHeight + topMargin;
  }, [containerHeight]);

  const scrollViewMaxHeight = useMemo(() => {
    return containerHeight - topHeight;
  }, [containerHeight]);

  useEventBus('refresh-entrusted-order-list', data => {
    refreshOrderList({ ...data });
  });

  const initOrderList = async () => {
    const body: Record<string, number | string | string[]> = {
      pageNo: pageNo.current,
      limit: 10,
      searchText: orderNo.current,
      orderState: orderState.current,
    };
    let { res, err } = await request.post('trade-service/commissionOrder/page', {
      ...body,
    });

    if (res) {
      const { totalPage, size, current, total: _total, records = [] } = res;
      setTotal(_total);
      if (pageNo.current === 1) {
        setList([...records]);
      } else {
        setList([...list, ...records]);
      }
    }
  };

  const getListLength = async () => {
    const { res, err } = await request.get<any>('trade-service/v1/tradeOrder/getNumByState', {
      type: PAGE_TYPE_ENUM.ENTRUST_ORDER,
    });
    if (!err) {
      let statusList: any[] = [];
      res.forEach(item => {
        statusList.push({
          title: item.message,
          count: item.num > 0 ? item.num : String(item.num),
          code: item.code,
        });
      });
      statusList.unshift({
        title: '全部',
        count: -1,
        code: 'all',
      });
      setSortData([...statusList]);
    }
    console.log('getListLength', res);
  };

  const refreshList = useCallback(async () => {
    setRefreshing(true);
    pageNo.current = 1;
    await initOrderList();
    setRefreshing(false);
  }, [refreshing]);

  useEffect(() => {
    setTab();
    getListLength();
  }, []);

  useEffect(() => {
    setInit(false);
  }, [curIndex]);

  const handleTabChange = (index: number) => {
    pageNo.current = 1;

    // 关闭所有滑动弹窗
    setList([]);
    orderState.current = tabStateInfo[index];
    setCurIndex(index);
    initOrderList();
    setTimeout(() => {
      setInit(true);
      setSortInit(true);
    }, 300);
  };

  const setTab = () => {
    const queryOrderState = params.orderState;
    const tabIndex = Number(getKeyByValue(tabStateInfo, queryOrderState)) || 0;
    handleTabChange(tabIndex);
  };

  const handleSearch = (orderSn: string) => {
    orderNo.current = orderSn;
    setList([]);
    setTimeout(() => {
      initOrderList();
    }, 100);
  };

  const handleOrderButtonOpenPopup = data => {
    console.log('data.data', data.data);
    setSelectOrderItem(data.data);
    handleOpenPayPopup();
  };

  const renderItem = ({ item }) => {
    return (
      <OrderListItem
        openPayPopup={handleOrderButtonOpenPopup}
        orderItem={item}
        orderType={PAGE_TYPE_ENUM.ENTRUST_ORDER}
        refreshOrder={data => refreshOrderList({ ...data, curIndex })}
      />
    );
  };

  const renderHeaderRight = () => {
    const handleCreateGoods = () => {
      navigateTo({
        url: '/pages/order/entrusted/created/index',
      });
    };

    return (
      <SFButton
        type="black"
        size="small"
        plain
        width="none"
        className="w-36"
        onClick={handleCreateGoods}
      >
        创建
      </SFButton>
    );
  };

  Taro.useDidShow(() => {
    getListLength();
  });

  return (
    <SFLayout
      navigationOptions={{
        title: '受托结算',
        titleIcon: 'svg_tips',
        onTitleIconClick: () => {
          setTipsShow(true);
        },
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: renderHeaderRight(),
      }}
      showNavigation
    >
      <View className="box-border relative w-full h-full bg-white">
        <View className="w-full bg-white">
          <OrderSearchHeader
            placeholder="商品标题/订单编号"
            showBackIcon={false}
            showRightIcon={false}
            onSearch={handleSearch}
          />
          {sortInit && (
            <TitleCountTabs
              tabs={sortData}
              initActive={curIndex}
              onChange={handleTabChange}
              className={classNames('box-inner gap-22', 'h-40')}
            />
          )}
        </View>
        <View className="box-border w-full bg-F5F5F5">
          <View className="" style={{ height: scrollViewMaxHeight }}>
            {list.length > 0 && init && (
              <>
                <SFListView
                  className={classNames('h-full px-8 box-border')}
                  topHeight={topHeight}
                  list={list}
                  renderItem={renderItem}
                  numColumns={1}
                  onRefresh={refreshList}
                  refreshing={refreshing}
                  onEndReached={onScrollToLower}
                  hasMore={hasMore}
                />
              </>
            )}
            {list.length === 0 && init && (
              <View className="flex flex-col items-center justify-center w-full h-full">
                <SvgImage name="svg_order_empty-order" className="w-62 h-79" />
                <Text className="font-medium text-black text-18 mt-25">暂无订单</Text>
              </View>
            )}
          </View>
        </View>

        <SFPayPanel
          amountPrice={selectOrderItem.commissionAmount}
          orderSn={selectOrderItem.commissionOrderNo}
          orderId={selectOrderItem.id}
          isOpened={showPayPoup}
          replacePage={false}
          tenantId={PAY_TYPE_ENUM.ENTRUST_ORDER}
          onClose={() => {
            handleClosePayPopup();
          }}
        />
      </View>
      <TipsModal
        show={tipsShow}
        content={entrustedContent}
        onCancel={() => {
          setTipsShow(false);
        }}
      />
    </SFLayout>
  );
}
