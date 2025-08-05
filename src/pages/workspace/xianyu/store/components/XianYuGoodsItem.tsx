import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import SFSwipeAction, { ISwipeActionOption } from '@/components/SFSwipeAction';
import { ConsignmentGoodsStatus, ConsignmentGoodsStatusMap } from '@/constants/library';
import { emit } from '@/libs/eventBus';
import { IBrand } from '@/pages/goods/category/types';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { hoverOpacity, hoverWhite } from '@/style/tools';
import request from '@/utils/request';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { showInfo, showSuccess } from '@/utils/toast';
import { Swiper, SwiperItem, Text, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import React, { useCallback, useMemo, useRef, useState } from 'react';

const tab0Options = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];
const tab1Options = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];
const tab2Options = [{ text: '取消寄售', style: { backgroundColor: '#FFC556' } }];

interface IProps {
  item: ISaleGoodsItem;
  goodsType: 0 | 1 | 2; // 0:自有商品 1:寄售商品 2:受托商品
}

const LibraryGoodsItem: React.FC<IProps> = ({ item, goodsType }) => {
  const [showTips, setShowTips] = useState<'wuyu' | 'xianyu' | null>(null);
  const showTipsTimer = useRef<NodeJS.Timeout | null>(null);

  const isOwnGoods = goodsType === 0;
  const isConsignmentGoods = goodsType === 1;
  const isEntrustedGoods = goodsType === 2; // 受托商品

  const showWuyuIcon = useMemo(() => {
    return item.goodsChannel === 0 || item.goodsChannel === 2;
  }, [item.goodsChannel]);

  const showXianyuIcon = useMemo(() => {
    return item.goodsChannel === 1 || item.goodsChannel === 2;
  }, [item.goodsChannel]);

  // 受托商品 在途
  const isEntrustedWaitReceive = useMemo(() => {
    // if (
    //   item.consignmentStatus === ConsignmentGoodsStatus.COMPLETED ||
    //   item.consignmentStatus === ConsignmentGoodsStatus.CANCELED ||
    //   item.consignmentStatus === ConsignmentGoodsStatus.FINISH
    // ) {
    //   return false;
    // }
    // return true;
    return item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE;
  }, [item.consignmentStatus]);

  const currentOptions = useMemo(() => {
    if (goodsType === 0) {
      return tab0Options;
    }
    if (goodsType === 1) {
      if (
        item.consignmentStatus === null ||
        item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP
      ) {
        //  未寄售 & 待发货 展示删除
        return tab1Options;
      } else if (item.consignmentStatus === ConsignmentGoodsStatus.COMPLETED) {
        // 寄售中 展示取消
        return tab2Options;
      }
    }
    return undefined;
  }, [goodsType, item.consignmentStatus]);

  // const handleRowClick = () => {
  //   if (item.state === 1) {
  //     navigateWithParams('/pages/workspace/xianyu/detail/index', { spuId: item.id });
  //   } else {
  //     navigateWithParams('/pages/workspace/xianyu/detail/index', { spuId: item.id });
  //   }
  // };
  const handleRowClick = () => {
    if (item.publishState === 1) {
      navigateWithParams('/pages/workspace/xianyu/detail/index', { spuId: item.id });
    } else {
      navigateWithParams('/pages/workspace/xianyu/edit/index', { id: item.id, type: 'edit' });
    }
  };

  // 商品状态 1上架 2下架:
  const toggleSpuStatus = async (spuStatus: 1 | 2) => {
    const { err, res } = await request.post('goods-service/goodsSpu/toggleSpuStatus', {
      id: item.id,
      spuStatus,
    });
    if (!err) {
      // 成功
      // showSuccess('操作成功');
      emit('refresh-library-page');
    }
  };

  const deleteGoods = async () => {
    Taro.showLoading();
    const { err, res } = await request.post(`goods-service/goodsSpu/delete?id=${item.id}`);
    if (!err) {
      // 成功
      showSuccess('删除成功');
      emit('refresh-library-page');
    }
    Taro.hideLoading();
  };

  const cancelConsignment = async () => {
    Taro.showLoading();
    const { err, res } = await request.post(
      'trade-service/v1/consignmentOrder/cancel?spuId=' + item.id,
    );
    if (!err) {
      showSuccess('取消寄售成功');
      emit('refresh-library-page');
    }
    Taro.hideLoading();
  };

  const handleOptionsClick = useCallback((options: ISwipeActionOption, index: number) => {
    console.log('🚀 ~ handleOptionsClick ~ options:', options);
    if (options.text === '删除') {
      deleteGoods();
    } else if (options.text === '取消寄售') {
      cancelConsignment();
    }
  }, []);

  const handleChannelClick = (e: any, channel: 'wuyu' | 'xianyu') => {
    e?.stopPropagation?.();
    setShowTips(channel);
    if (showTipsTimer.current) {
      clearTimeout(showTipsTimer.current);
      showTipsTimer.current = null;
    }
    showTipsTimer.current = setTimeout(() => {
      setShowTips(null);
    }, 1500);
  };

  const renderChannelRow = () => {
    return (
      <View className="flex flex-row justify-end box-border mt-10 h-20 w-full">
        {showWuyuIcon && (
          <View className="relative">
            {showTips === 'wuyu' && [
              <View className="absolute -top-42 -left-80" key="wuyu-tips-bg">
                <SvgImage name="svg_publish_tips_bg" className="w-108 h-42" />
              </View>,
              <View
                className="absolute -top-42 -left-80 w-108 h-42 text-14 text-white px-12 pt-8"
                key="wuyu-tips-text"
              >
                已发布到物鱼
              </View>,
            ]}
            <View
              className="mr-8 w-20 h-20 rounded-full overflow-hidden"
              {...hoverOpacity}
              onClick={e => handleChannelClick(e, 'wuyu')}
            >
              <SvgImage name="svg_workspace_wuyu" className="w-20 h-20" />
            </View>
          </View>
        )}
        {showXianyuIcon && (
          <View className="relative">
            {showTips === 'xianyu' && [
              <View className="absolute -top-42 -left-80" key="xianyu-tips-bg">
                <SvgImage name="svg_publish_tips_bg" className="w-108 h-42" />
              </View>,
              <View
                className="absolute -top-42 -left-80 w-108 h-42 text-14 text-white px-12 pt-8"
                key="xianyu-tips-text"
              >
                已发布到闲鱼
              </View>,
            ]}
            <View
              {...hoverOpacity}
              onClick={e => handleChannelClick(e, 'xianyu')}
              className="w-20 h-20 rounded-full overflow-hidden"
            >
              <SvgImage name="svg_workspace_xianyu" className="w-20 h-20" />
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderLocationRow = () => {
    return (
      <View className="flex flex-row justify-between items-center mt-6 w-full h-17">
        {/* {item.entrusted?.storeName && ( */}
        <Text className="w-half text-12" space="ensp">
          <Text className="text-2C2A2D">受托方</Text>
          <Text className="text-6A6A6A"> {item.entrusted?.storeName || ' --'}</Text>
        </Text>
        {/* )} */}
        {item.manageStore?.storeName && (
          <Text className="w-half text-12" space="ensp">
            <Text className="text-2C2A2D">管理方</Text>
            <Text className="text-6A6A6A"> {item.manageStore?.storeName}</Text>
          </Text>
        )}
      </View>
    );
  };

  const renderDeliveryStatus = () => {
    return (
      <View
        className={classNames('h-18 px-4 py-2', 'flex flex-row items-center', {
          'bg-F2F3F5':
            item.consignmentStatus === null ||
            item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
          // 'bg-E8FFEA': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
          'bg-EAFCD5': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE,
          'bg-FFF7E8': item.consignmentStatus === ConsignmentGoodsStatus.COMPLETED,
          'bg-FFECE8': item.consignmentStatus === ConsignmentGoodsStatus.CANCELED,
        })}
      >
        <View
          className={classNames('text-10', {
            'text-86909C':
              item.consignmentStatus === null ||
              item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
            // 'text-00B42A': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
            'text-5CC62E': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE,
            'text-FF7D00': item.consignmentStatus === ConsignmentGoodsStatus.COMPLETED,
            'text-F53F3F': item.consignmentStatus === ConsignmentGoodsStatus.CANCELED,
          })}
        >
          {item.consignmentStatus === null
            ? '未寄售'
            : ConsignmentGoodsStatusMap[item.consignmentStatus]}
        </View>
      </View>
    );
  };

  const renderEntrustedDeliveryStatus = () => {
    if (!isEntrustedWaitReceive) {
      // 寄售中 已取消 已完成
      return null;
    }
    return (
      <View className={classNames('h-18 px-4 py-2', 'flex flex-row items-center', 'bg-EAFCD5')}>
        <View className={classNames('text-10', 'text-5CC62E')}>在途</View>
      </View>
    );
  };

  const renderEntrustedRow = () => {
    return (
      <View className="flex flex-row items-center justify-between h-20 mt-8">
        <Text className="w-half text-12 text-2C2A2D" space="ensp">
          <Text className="">寄售方：</Text>
          <Text className="">{item.consignmentStore?.storeName}</Text>
        </Text>

        {showWuyuIcon && (
          <View className="relative">
            {showTips === 'wuyu' && [
              <View className="absolute -top-42 -left-80" key="wuyu-tips-bg">
                <SvgImage name="svg_publish_tips_bg" className="w-108 h-42" />
              </View>,
              <View
                className="absolute -top-42 -left-80 w-108 h-42 text-14 text-white px-12 pt-8"
                key="wuyu-tips-text"
              >
                已发布到物鱼
              </View>,
            ]}
            <View
              className="mr-8 w-20 h-20 rounded-full overflow-hidden"
              {...hoverOpacity}
              onClick={e => handleChannelClick(e, 'wuyu')}
            >
              <SvgImage name="svg_workspace_wuyu" className="w-20 h-20" />
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SFSwipeAction
      key={item.id}
      // options={currentOptions}
      // onClick={handleOptionsClick}
      // disabled={!swipeOptions}
    >
      <View
        className="px-16 py-12 box-border w-screen shrink-0 bg-white border-b-1px tap-white flex flex-col"
        key={item.id}
        hoverStyle={{ backgroundColor: '#efefef' }}
        onClick={handleRowClick}
      >
        <View className="flex flex-row items-center">
          <SFImage className="w-64 h-64 shrink-0" src={item.spuImageUrl} cdnWidth={64} />
          <View className="flex flex-col ml-10 grow w-0">
            <View className="flex flex-row justify-between items-center">
              <View className="text-2C2A2D text-16 font-semibold">{item.brandEnName}</View>
              {/*{isConsignmentGoods && renderDeliveryStatus()}*/}
              {/*{isEntrustedGoods && renderEntrustedDeliveryStatus()}*/}
            </View>
            <Text numberOfLines={2} className="mt-4 text-2C2A2D text-12 text-line-2">
              {item.brandName} {item.goodsName}
            </Text>
            <Text className="text-12 text-2C2A2D mt-4 font-semibold">¥ {item.pubPrice}</Text>
          </View>
        </View>
        {/*{isOwnGoods && (showWuyuIcon || showXianyuIcon) && renderChannelRow()}*/}
        {/*{isConsignmentGoods &&*/}
        {/*  (item.manageStore?.storeName || item.entrusted?.storeName) &&*/}
        {/*  renderLocationRow()}*/}
        {/*{isEntrustedGoods && renderEntrustedRow()}*/}
      </View>
    </SFSwipeAction>
  );
};

export default React.memo(LibraryGoodsItem);
