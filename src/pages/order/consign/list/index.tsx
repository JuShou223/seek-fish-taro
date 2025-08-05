/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/consign/list/index.tsx
 * @Description: 寄售结算订单
 */
import { View, Text } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { type IBtnItem } from '@/pages/order/types/index';
import OrderSearchHeader from '@/pages/order/componnets/OrderSearchHeader';
import classNames from 'classnames';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFListView from '@/components/SFListView';
import { isRN } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';
import request from '@/utils/request';
import OrderListItem from '@/pages/order/entrusted/list/components/OrderListItem';
import { PAGE_TYPE_ENUM } from '@/pages/order/types/index';
import { useUserStore } from '@/store';
import TipsModal from './components/TipsModal';
import { IEntrustedOrderListItem } from '../../entrusted/types/index';

// 输入框高度
const inputPxHeight = 36;
// tab区域高度
const tabListPxHeight = 0;
const entrustedContent =
  '寄售商品只有指定管理方时，由管理方安排结算。若指定了受托方，则由最新的受托方安排结算。寄售商品若在物鱼店铺售出时，该订单将在物鱼完成卖家结算后，系统将自动创建待结算的受托订单。';

export default function OrderList() {
  const [init, setInit] = useState(false);
  const [tipsShow, setTipsShow] = useState(false);
  const [list, setList] = useState<IEntrustedOrderListItem[]>([]);
  // 下拉底部加载更多
  const [total, setTotal] = useState(0);
  const pageNo = useRef(1);
  const orderNo = useRef('');
  const orderState = useRef('');
  const [refreshing, setRefreshing] = useState(false);
  const hasMore = useMemo(() => list.length < total, [list, total]);
  const userStore = useUserStore();

  const { containerHeight } = useScrollViewHook();

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      initOrderList();
    }
  };

  const refreshList = useCallback(async () => {
    setRefreshing(true);
    pageNo.current = 1;
    await initOrderList();
    setRefreshing(false);
  }, [refreshing]);

  const topHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() ? bottomSafeArea() : 34;
    // 往上移动的距离
    const topMargin = isRN ? -34 : 0;
    return px2pix(inputPxHeight + tabListPxHeight, 1) + bottomHeight + topMargin;
  }, [containerHeight]);

  const scrollViewMaxHeight = useMemo(() => {
    return containerHeight - topHeight;
  }, [containerHeight]);

  const initOrderList = async () => {
    const body: Record<string, number | string | string[]> = {
      pageNo: pageNo.current,
      limit: 10,
      searchText: orderNo.current,
      consignmentStoreId: userStore.sellerId,
    };
    let { res, err } = await request.post('trade-service/v/consignmentSettle/page', {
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

  const setTab = () => {
    handleTabChange(0);
  };

  useEffect(() => {
    setTab();
  }, []);

  const handleTabChange = (index: number) => {
    pageNo.current = 1;

    // 关闭所有滑动弹窗
    setList([]);
    initOrderList();
    setTimeout(() => {
      setInit(true);
    }, 300);
  };

  const handleSearch = (orderSn: string) => {
    orderNo.current = orderSn;
    setList([]);
    setTimeout(() => {
      initOrderList();
    }, 100);
  };

  const renderItem = ({ item }) => {
    return (
      <OrderListItem
        orderItem={item}
        transProps={{
          consignmentStoreId: 'commissionStoreId',
          consignmentStoreName: 'commissionStoreName',
          consignmentLogo: 'commissionStoreLogo',
          commissionAmount: 'consignmentTotalAmount',
        }}
        orderType={PAGE_TYPE_ENUM.CONSIGN_ORDER}
      />
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '寄售结算',
        titleIcon: 'svg_tips',
        onTitleIconClick: () => {
          setTipsShow(true);
        },
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
      }}
    >
      <View className="box-border relative w-full h-full bg-white">
        <View className="w-full bg-white">
          <OrderSearchHeader
            placeholder="商品名称/订单编号"
            showBackIcon={false}
            showRightIcon={false}
            onSearch={handleSearch}
          />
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
