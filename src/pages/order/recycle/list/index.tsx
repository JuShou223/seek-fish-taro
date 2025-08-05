/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/list/index.tsx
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
import { useRecycleOrderStore } from '@/store/recycleOrder';
import OrderListItem from './components/OrderListItem';
import { useOrderPopupHook } from '../../hooks/useOrderPopupHook';
import { IRecycleItem, RECYLE_ORDER_STATS_ENUM } from '../types';
import { useAddHook } from '../add/useAddHook';
import TipsModal from './components/TipsModal';

const tabStateInfo = {
  '0': '',
  '1': RECYLE_ORDER_STATS_ENUM.WAIT_RECEIVE,
  '2': RECYLE_ORDER_STATS_ENUM.RECEIVED,
  '3': RECYLE_ORDER_STATS_ENUM.CANCELED,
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
  const [list, setList] = useState<IRecycleItem[]>([]);
  const [tipsShow, setTipsShow] = useState(false);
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

  const { onCancelOrder, onSaveReceipt } = useAddHook();
  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook({
    topHeight: 108,
    bottomHeight: 20,
  });
  const recycleOrderStore = useRecycleOrderStore();
  const { params }: any = Taro.useRouter();

  // 前端更新受托订单列表状态
  const refreshOrderList = async (refreshParams: any) => {
    if (!refreshParams) return;
    const { id, action, isDelete } = refreshParams;
    const { res, err }: any = await request.get<any>('trade-service/recycleOrder/get', {
      id,
    });
    if (action === 'add' && (tabStateInfo[curIndex] === res.orderState || curIndex === 0)) {
      // 新增
      list.unshift({ ...res });
      setList([...list]);
    } else if (curIndex !== 0 && isDelete) {
      // 非全部tab
      let targetIndex = list.findIndex(item => Number(id) === Number(item.id));
      list.splice(targetIndex, 1);
      setList([...list]);
    } else {
      if (!err && res) {
        let newOrderList = list.map(item => {
          let newItem: any = item;
          if (id === item.id) {
            newItem = {
              ...newItem,
              orderState: res.orderState,
              orderStateDesc: res.orderStateDesc,
              goodsSpuAddDto: res.goodsSpuAddDto,
            };
          }
          return newItem;
        });
        setList([...newOrderList]);
      }
    }
    getListLength();
  };

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      initOrderList();
    }
  };

  useEventBus('refresh-recycle-list', data => {
    refreshOrderList({ ...data });
  });

  const initOrderList = async () => {
    const body: Record<string, number | string | string[]> = {
      pageNo: pageNo.current,
      limit: 10,
      searchText: orderNo.current,
      orderState: orderState.current,
    };
    let { res, err } = await request.post('trade-service/recycleOrder/page', {
      ...body,
    });

    if (!err) {
      const { size, current, total: _total, records = [] } = res;
      setTotal(_total);
      if (pageNo.current === 1) {
        setList([...records]);
      } else {
        setList([...list, ...records]);
      }
    }
  };

  const getListLength = async () => {
    const { res, err } = await request.get<any>('trade-service/recycleOrder/getNumByState');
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

  const renderItem = ({ item }) => {
    return (
      <OrderListItem
        orderItem={{ ...item }}
        onCancel={() =>
          onCancelOrder(item, () => {
            refreshOrderList({ id: item.id, recycleNo: item.recycleNo });
          })
        }
        onConfirm={() => {
          onSaveReceipt(2, item, () => {
            refreshOrderList({ id: item.id, recycleNo: item.recycleNo, isDelete: true });
          });
        }}
      />
    );
  };

  const renderHeaderRight = () => {
    const handleCreateGoods = () => {
      recycleOrderStore.setState({ recycleGoodsInfo: null });
      navigateTo({
        url: '/pages/order/recycle/add/index',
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
        title: '回收订单',
        leftIcon: 'back',
        titleIcon: 'svg_tips',
        onTitleIconClick: () => {
          setTipsShow(true);
        },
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
              layout="between"
              className="h-40 mt-4 gap-30"
            />
          )}
        </View>
        <View className="box-border w-full bg-F5F5F5">
          <View className="" style={{ height: scrollViewMaxHeight }}>
            {list.length > 0 && init && (
              <>
                <SFListView
                  className={classNames('h-full px-8 box-border')}
                  topHeight={108}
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
        onCancel={() => {
          setTipsShow(false);
        }}
      />
    </SFLayout>
  );
}
