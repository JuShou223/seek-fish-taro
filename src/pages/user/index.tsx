/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/index.tsx
 * @Description:
 */
import request from '@/utils/request';
import MemberCardHeader from '@/assets/images/member-card-header.png';
import MemberCard from '@/assets/images/member-card.png';
import NoMemberCard from '@/assets/images/no-member-card.png';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useTabItemTap } from '@tarojs/taro';
import { useEffect, useMemo, useState } from 'react';
import SFNavigation from '@/components/SFNavigation';
import WalletBg from '@/assets/images/wallet-bg.png';
import SFImage from '@/components/SFImage';
import { navigateTo } from '@/utils/router';
import { useUserStore } from '@/store';
import { PAGE_TYPE_ENUM, PURCHASE_ORDER_STATS_ENUM } from '@/pages/order/types/index';
import { useImChat } from '@/pages/im/hooks/useImChat';
import { useStoreInfo } from '@/pages/user/hooks/useStoreInfo';
import classNames from 'classnames';
import { isReactNative, isMiniProgram } from '@/utils/index';
import { defaultAvatar } from '@/pages/user/utils/constant';
import SvgImage from '@/components/base/SvgImage';
import { useBottomTabBarHook } from '@/components/base/BottomTabBar/hook';
import SFLayout from '@/layouts';
import './index.scss';
import { useWalletInfo } from './hooks/useWalletInfo';

export default function User() {
  const { storeInfo, onGetStoreInfo }: any = useStoreInfo();
  const { walletInfo, setWalletInfo, onGetWalletInfo }: any = useWalletInfo();
  const [myEntryList, setMyEntryList] = useState<any>({
    tool: [
      {
        label: '购物车',
        icon: 'svg_user_cart',
        url: '/pages/goods/shoppingcart/index',
      },
      {
        label: '我的收藏',
        icon: 'svg_user_collection',
        url: '/pages/user/mycollection/index',
      },
      {
        label: '我的足迹',
        icon: 'svg_user_history',
        url: '/pages/user/history/index',
      },
    ],
    purchase: [
      {
        label: '待付款',
        code: 'UNPAID',
        icon: 'svg_pending-payment',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.PendingPayment}`,
        // width: Taro.pxTransform(21),
        // height: Taro.pxTransform(22),
        width: 21,
        height: 22,
      },
      {
        label: '待发货',
        code: 'WAIT_SHIP',
        icon: 'svg_to-be-shipped',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.PendingShipment}`,
        width: 21,
        height: 20,
      },
      {
        label: '待收货',
        code: 'WAIT_RECEIVE',
        icon: 'svg_to-be-received',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.PendingReceipt}`,
        width: 26,
        height: 23,
      },
      {
        label: '退款/售后',
        code: 'AFTER_SALES',
        icon: 'svg_to-be-aftersale',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.AfterSales}`,
        width: 26,
        height: 23,
      },
      {
        label: '已完成',
        code: 'COMPLETED',
        icon: 'svg_completed',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.PURCHASE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.Completed}`,
        width: 21,
        height: 22,
      },
    ],
    sell: [
      {
        label: '待付款',
        code: 'UNPAID',
        icon: 'svg_pending-payment',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.SALE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.PendingPayment}`,
        width: 21,
        height: 22,
      },
      {
        label: '待发货',
        code: 'WAIT_SHIP',
        icon: 'svg_to-be-shipped',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.SALE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.PendingShipment}`,
        width: 21,
        height: 20,
      },
      {
        label: '待收货',
        code: 'WAIT_RECEIVE',
        icon: 'svg_to-be-received',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.SALE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.PendingReceipt}`,
        width: 26,
        height: 23,
      },
      {
        label: '退款/售后',
        code: 'AFTER_SALES',
        icon: 'svg_to-be-aftersale',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.SALE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.AfterSales}`,
        width: 26,
        height: 23,
      },
      {
        label: '已完成',
        code: 'COMPLETED',
        icon: 'svg_completed',
        url: `/pages/order/list/index?orderPageType=${PAGE_TYPE_ENUM.SALE_ORDER}&orderState=${PURCHASE_ORDER_STATS_ENUM.Completed}`,
        width: 21,
        height: 22,
      },
    ],
  });

  const setShowMoney = () => {
    setWalletInfo({
      ...walletInfo,
      show: !walletInfo.show,
    });
  };

  const walletBtnClass = classNames(
    'w-72 h-28 rounded-14 flex justify-center items-center relative',
    Number(walletInfo.money) > 0
      ? {
          'text-393949': true,
        }
      : {
          'bg-BDBDBD': true,
          'text-FFFFFF': true,
        },
  );

  const walletBtnTextClass = classNames(
    'text-14 z-3',
    Number(walletInfo.money) > 0
      ? {
          'text-393949': true,
        }
      : {
          'text-FFFFFF': true,
        },
  );

  const getDotClass = (count: number) => {
    let baseClass =
      'rounded-full bg-F53F3F h-16 text-11 text-FFFFFF text-center font-medium absolute right-0 -top-8 dot-position';
    if (count < 10) {
      baseClass += ' w-16';
    } else if (10 <= count && count < 100) {
      baseClass += ' w-20';
    } else {
      baseClass += ' w-28';
    }
    return baseClass;
  };

  useBottomTabBarHook();

  // useTabItemTap(options => {
  //   useUserStore.getState().checkLogin();
  // });
  // 开通物鱼卖家
  interface IOpenCheck {
    openFlag: boolean;
    openStep: number;
  }
  const [openCheck, setOpenCheck] = useState<IOpenCheck>({
    openFlag: false,
    openStep: 0,
  });
  const getSellerOpenCheck = async () => {
    const { res, err } = await request.post<IOpenCheck>(
      'member-service/sellerInfo/getSellerOpenCheck',
      {},
    );
    if (res) {
      setOpenCheck(res);
    }
  };
  const onOpenSeller = () => {
    if (!openCheck.openFlag && openCheck.openStep > 0) {
      navigateTo({
        url: '/pages/user/applyseller/index?step=' + openCheck.openStep,
      });
    } else {
      navigateTo({
        url: '/pages/user/settings/storeset/index',
      });
    }
  };

  const getOrderCount = async (orderPageType: 1 | 2) => {
    const { res, err } = await request.get<any>('trade-service/v1/tradeOrder/getNumByState', {
      type: orderPageType,
    });
    if (res?.length) {
      const key = orderPageType === 1 ? 'purchase' : 'sell';
      const newList = {
        ...myEntryList,
        [key]: myEntryList[key].map((item: any) => {
          res.forEach((item1: any) => {
            if (item.code === item1.code) {
              item.count = item1.num;
              // item.count = 100;
            }
          });
          return item;
        }),
      };
      console.log(newList);

      setMyEntryList(newList);
    }
  };

  Taro.useDidShow(() => {
    if (useUserStore.getState().isLogin()) {
      onGetStoreInfo();
      onGetWalletInfo();
      getOrderCount(1);
      getOrderCount(2);
      getSellerOpenCheck();
    }
  });

  const copyText = (str: string) => {
    Taro.setClipboardData({
      data: str, //要被复制的内容
      success: () => {
        //复制成功的回调函数
      },
    });
  };

  const withDraw = () => {
    if (Number(walletInfo.money) <= 0) {
      Taro.showToast({
        title: '可提现余额不足',
        icon: 'none',
      });
    } else {
      gotoPage({ url: '/pages/user/wallet/withdraw/index' });
    }
  };

  const gotoSettings = () => {
    navigateTo({
      url: '/pages/user/settings/list/index',
    });
  };

  const gotoOrderList = type => {
    navigateTo({
      url: `/pages/order/list/index?orderPageType=${type}`,
    });
  };

  const gotoPage = (item: any) => {
    if (!item.url) {
      Taro.showToast({
        title: '即将上线，敬请期待',
        icon: 'none',
      });
      return;
    }
    navigateTo({
      url: item.url,
    });
  };

  return (
    <SFLayout showBottomTabBar>
      <View className="flex flex-col items-center w-screen h-screen bg-F7F7F7">
        <SFNavigation className={classNames(isReactNative() ? 'h-36 mb-10' : '')} />
        <View className={classNames('box-border relative z-50 w-full px-20 pt-20 pb-18')}>
          <View className="flex flex-row justify-between items-center">
            {storeInfo && (
              <View className="flex flex-row items-center" onClick={onOpenSeller}>
                <View className="text-0">
                  <SFImage
                    src={storeInfo?.storeLogo || defaultAvatar}
                    className="w-63 h-63 rounded-full"
                    cdnWidth={48}
                  />
                </View>
                <View className="flex flex-col ml-12">
                  <Text className="font-semibold text-2C2A2D text-18">{storeInfo?.storeName}</Text>
                  {storeInfo.wyStrictFlag === 'Y' && (
                    <SvgImage name="svg_user_tag" className="w-61 h-14 mt-6" />
                  )}
                </View>
              </View>
            )}
            <View onClick={() => gotoSettings()}>
              <SvgImage name="svg_settings_black" className="w-20 h-20" />
            </View>
          </View>

          <View className="flex flex-row items-center justify-between pr-6 mt-28">
            {myEntryList.tool.map(item => {
              return (
                <View
                  className="flex flex-row items-center"
                  key={item.url}
                  onClick={() => gotoPage(item)}
                >
                  <SvgImage name={item.icon} className="w-20 h-20" />
                  <Text className="ml-6 font-normal text-2C2A2D text-14">{item.label}</Text>
                </View>
              );
            })}
          </View>
        </View>
        <View className="w-full h-214 px-15 box-border">
          <View className="relative h-214">
            <SFImage
              src="https://wuyu-public.oss-cn-hangzhou.aliyuncs.com/test/io-service/admin/1753278897909-%E7%BC%96%E7%BB%84%2020%402x.png"
              className="absolute top-0 left-0 block w-full h-214 z-1"
              cdnWidth={346}
              cdnHeight={214}
            />
            <View className="relative z-3 pt-12">
              <View className="flex flex-row items-center pl-16">
                <SvgImage name="svg_wallet_icon" color="#fff" className="mr-8 w-14 h-14" />
                <Text className="font-medium text-white text-16">物鱼钱包</Text>
              </View>
              <View className="flex flex-row items-center justify-between mt-18 px-20">
                <View>
                  <View onClick={setShowMoney} className="flex flex-row items-center">
                    <Text className="text-white text-14 mr-7">总金额 (元)</Text>
                    {walletInfo.show ? (
                      <SvgImage name="svg_view_wallet_money" color="#fff" className="h-10 w-14" />
                    ) : (
                      <SvgImage
                        name="svg_view_wallet_disabled"
                        color="#fff"
                        className="mt-4 w-15 h-8"
                      />
                    )}
                  </View>
                  <View>
                    {walletInfo.show ? (
                      <View
                        className="flex flex-row items-center h-34 text-24 text-white"
                        onClick={() => withDraw()}
                      >
                        <Text className="mr-4 text-24 text-white">{walletInfo.money}</Text>
                        <SvgImage name="svg_money_arrow" color="#fff" className="w-16 h-16 mt-2" />
                      </View>
                    ) : (
                      <View className="flex flex-row font-medium h-34 text-24 text-white items-top">
                        <Text className="font-medium text-24 text-white">****</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View className={walletBtnClass} onClick={() => withDraw()}>
                  {Number(walletInfo.money) > 0 && (
                    <SvgImage
                      name="svg_wallet_withdraw"
                      className="absolute top-0 left-0 w-72 h-28 z-1"
                    />
                  )}
                  <Text className={walletBtnTextClass}>提现</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
        <View className="box-border w-full px-16">
          {!walletInfo.created && (
            <View className="relative h-64 rounded-t-20">
              <SFImage
                src={NoMemberCard}
                className="absolute top-0 left-0 block w-full h-64 z-1"
                cdnWidth={343}
                cdnHeight={64}
              />
              <View className="relative flex flex-row items-center justify-between h-64 pl-30 pr-13 z-3">
                <View className="flex flex-row items-center">
                  <SvgImage name="svg_wallet_icon" className="mr-8 w-17 h-18" />
                  <Text className="font-medium text-FFE19C text-16">物鱼钱包</Text>
                </View>
                <View
                  className="relative flex items-center justify-center h-32 w-86 text-393949 rounded-16"
                  onClick={() => gotoPage({ url: '/pages/user/applyseller/index?step=1' })}
                >
                  <SvgImage name="svg_wallet_active" className="absolute top-0 left-0 h-32 w-86" />
                  <Text className="z-10 text-center text-14">立即开通</Text>
                </View>
              </View>
            </View>
          )}
          {walletInfo.created && (
            <View className="relative h-148">
              {/* <View className="h-48 wallet-bg-no-member rounded-t-20"></View>
              <View className="wallet-bg-member h-100"></View> */}
              <SFImage
                src={MemberCardHeader}
                className="block w-full h-48"
                cdnWidth={343}
                cdnHeight={48}
              />
              <SFImage src={MemberCard} className="w-full h-100" cdnWidth={343} cdnHeight={100} />
              <SFImage
                src={WalletBg}
                className="absolute top-0 left-0 w-full h-full rounded-t-20"
                cdnWidth={343}
                cdnHeight={148}
              />
              <View className="box-border absolute top-0 left-0 flex flex-col w-full px-8 h-148">
                <View className="flex flex-row items-center pl-10 mt-13">
                  <SvgImage name="svg_wallet_icon" className="mr-8 w-17 h-18" />
                  <Text className="font-medium text-FFE19C text-16">物鱼钱包</Text>
                </View>
                <View className="flex flex-row items-center mt-19 pl-13" onClick={setShowMoney}>
                  <Text className="text-EBD8B8 text-14 mr-7">总金额 (元)</Text>
                  {walletInfo.show ? (
                    <SvgImage name="svg_view_wallet_money" className="h-10 w-14" />
                  ) : (
                    <SvgImage name="svg_view_wallet_disabled" className="mt-4 w-14 h-7" />
                  )}
                </View>
                <View className="box-border flex flex-row justify-between w-full pr-5 mt-3 items-top pl-13">
                  {walletInfo.show ? (
                    <View
                      className="flex flex-row items-center h-34 text-24 text-EBD8B8"
                      onClick={() => withDraw()}
                    >
                      <Text className="mr-4 text-24 text-EBD8B8">{walletInfo.money}</Text>
                      <SvgImage name="svg_money_arrow" className="w-16 h-16 mt-2" />
                    </View>
                  ) : (
                    <View className="flex flex-row font-medium h-34 text-24 text-EBD8B8 items-top">
                      <Text className="font-medium text-24 text-EBD8B8">****</Text>
                    </View>
                  )}
                  <View className={walletBtnClass} onClick={() => withDraw()}>
                    {Number(walletInfo.money) > 0 && (
                      <SvgImage
                        name="svg_wallet_withdraw"
                        className="absolute top-0 left-0 w-72 h-28 z-1"
                      />
                    )}
                    <Text className={walletBtnTextClass}>提现</Text>
                  </View>
                </View>
                <View className="box-border flex flex-row items-center justify-between w-full px-8 pt-10 pb-8 mt-auto h-36 border-t-1-ECD9B833">
                  <View
                    className="flex flex-row items-center"
                    onClick={() => gotoPage({ url: '/pages/user/wallet/index' })}
                  >
                    <SvgImage name="svg_wallet_change" className="mr-8 w-17 h-15"></SvgImage>
                    <Text className="text-E8D5B7 text-12">余额变动</Text>
                  </View>
                  <View
                    className="flex flex-row items-center"
                    onClick={() => gotoPage({ url: '/pages/user/wallet/withdraw/records/index' })}
                  >
                    <SvgImage name="svg_withdraw_icon" className="mr-8 w-15 h-17"></SvgImage>
                    <Text className="text-E8D5B7 text-12">提现记录</Text>
                  </View>
                  <View
                    className="flex flex-row items-center"
                    onClick={() => gotoPage({ url: '/pages/user/cleanrecords/index' })}
                  >
                    <SvgImage name="svg_wallet_records" className="mr-8 w-15 h-17"></SvgImage>
                    <Text className="text-E8D5B7 text-12">结算记录</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
        <View className="box-border z-10 w-full px-17">
          <View
            onClick={() => gotoPage({ url: '/pages/sale/index' })}
            className="box-border flex flex-row items-center justify-between w-full px-8 py-12 mt-12 bg-white rounded-4"
          >
            <View className="flex flex-row items-center h-20">
              <SvgImage name="svg_my_goods_icon" className="h-17 w-17 mr-9" />
              <Text className="font-semibold text-2C2A2D text-14">我的售卖商品</Text>
            </View>
            <SvgImage name="svg_right_arrow_square" className="w-16 h-16" />
          </View>
          <View className="box-border px-8 py-12 bg-white mt-15 rounded-4">
            <View
              className="flex flex-row items-center justify-between pb-6 pl-2 border-b-1px"
              onClick={() => gotoOrderList(PAGE_TYPE_ENUM.PURCHASE_ORDER)}
            >
              <View className="flex flex-row items-center h-20">
                <SvgImage name="svg_buy_order_icon" className="h-16 mr-10 w-14" />
                <Text className="font-semibold text-2C2A2D text-14">采购订单</Text>
              </View>
              <SvgImage name="svg_right_arrow_square" className="w-16 h-16" />
            </View>
            <View className="flex flex-row items-center justify-between pl-8 pr-12 mt-15">
              {myEntryList.purchase.map(item => {
                return (
                  <View
                    className="relative flex flex-col items-center justify-center"
                    key={item.url}
                    onClick={() => gotoPage(item)}
                  >
                    <SvgImage
                      name={item.icon}
                      style={{ width: item.width, height: item.height, marginBottom: 6 }}
                    />
                    <Text className="text-2C2A2D text-12 opacity-70">{item.label}</Text>
                    {item.count > 0 && (
                      <View className={getDotClass(item.count)}>
                        {item.count > 99 ? '99+' : item.count}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
          <View className="box-border px-8 py-12 bg-white mt-14 rounded-4">
            <View
              className="flex flex-row items-center justify-between pb-6 pl-1 border-b-1px"
              onClick={() => gotoOrderList(PAGE_TYPE_ENUM.SALE_ORDER)}
            >
              <View className="flex flex-row items-center h-20">
                <SvgImage name="svg_sell_order_icon" className="w-16 h-14 mr-9" />
                <Text className="font-semibold text-2C2A2D text-14">售卖订单</Text>
              </View>
              <SvgImage name="svg_right_arrow_square" className="w-16 h-16" />
            </View>
            <View className="flex flex-row items-center justify-between pl-8 pr-12 mt-15">
              {myEntryList.sell.map(item => {
                return (
                  <View
                    className="relative flex flex-col items-center justify-center"
                    key={item.url}
                    onClick={() => gotoPage(item)}
                  >
                    <SvgImage
                      name={item.icon}
                      style={{ width: item.width, height: item.height, marginBottom: 6 }}
                    />
                    <Text className="text-2C2A2D text-12 opacity-70">{item.label}</Text>
                    {item.count > 0 && (
                      <View className={getDotClass(item.count)}>
                        {item.count > 99 ? '99+' : item.count}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </SFLayout>
  );
}
