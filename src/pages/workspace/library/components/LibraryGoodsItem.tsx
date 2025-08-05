import Checkbox from '@/components/base/Checkbox';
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
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import classNames from 'classnames';
import { isIOS, isRN } from '@/utils/platform';
import { shareText, shareImage } from '@/libs/wechat';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import EntrustedDeliveryStatus from './EntrustedDeliveryStatus';
import DeliveryStatus from './DeliveryStatus';

const tab0Options: any = [];
if (isRN) {
  tab0Options.push({ text: '分享', style: { backgroundColor: '#F59A23' } });
}
tab0Options.push({ text: '删除', style: { backgroundColor: '#FF4848' } });
const tab1Options = [{ text: '删除', style: { backgroundColor: '#FF4848' } }];
const tab2Options = [{ text: '取消寄售', style: { backgroundColor: '#FFC556' } }];

interface ICheckedSaleGoodsItem extends ISaleGoodsItem {
  checked?: boolean;
  goodsChannel?: number;
  channelExtendList: any[];
}

interface IProps {
  item: ICheckedSaleGoodsItem;
  goodsType: 0 | 1 | 2; // 0:自有商品 1:寄售商品 2:受托商品
  showChecked?: boolean; // 是否支持勾选
  showPrice?: boolean; // 是否展示价格
  onChangeGoodsItem?: any; // 勾选商品
  openSharePanel?: (spuId: any) => {}; // 打开分享
}

const LibraryGoodsItem: React.FC<IProps> = ({
  item,
  goodsType,
  showChecked = false,
  showPrice = true,
  onChangeGoodsItem,
  openSharePanel,
}) => {
  const [showTips, setShowTips] = useState<'wuyu' | 'xianyu' | null>(null);
  const showTipsTimer = useRef<NodeJS.Timeout | null>(null);

  const isOwnGoods = goodsType === 0;
  const isConsignmentGoods = goodsType === 1;
  const isEntrustedGoods = goodsType === 2; // 受托商品

  // 受托商品 在途
  const isEntrustedWaitReceive = useMemo(() => {
    return item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE;
  }, [item.consignmentStatus]);

  const showWuyuIcon = useMemo(() => {
    return item.goodsChannel === 0 || item.goodsChannel === 2;
  }, [item.goodsChannel]);

  const showXianyuIcon = useMemo(() => {
    const xianyuChannelExtendItem = item?.channelExtendList?.find(cItem => cItem.channel === 1);
    return (
      (item.goodsChannel === 1 || item.goodsChannel === 2) &&
      xianyuChannelExtendItem?.pushState === 1
    );
  }, [item.goodsChannel, item.channelExtendList]);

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

  const handleRowClick = () => {
    const params: any = {
      id: item.id,
      goodsType,
    };
    if (goodsType === 0) {
      // 编辑自有商品
      navigateWithParams('/pages/workspace/library/edit/index', params);
    } else if (goodsType === 1) {
      // 寄售商品
      if (
        item.consignmentStatus === null ||
        item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP
      ) {
        // 未寄售 或 待发货 可以编辑
        if (item.consignmentStatus === null) {
          params.currentStep = 2;
        } else {
          params.currentStep = 3;
        }
        navigateWithParams('/pages/workspace/library/create/index', params);
      } else {
        // 其他状态 只能查看
        navigateWithParams('/pages/workspace/library/detail/index', { spuId: item.id });
      }
    } else if (goodsType === 2) {
      // 受托商品
      if (isEntrustedWaitReceive) {
        // 在途状态, 无法编辑
        showInfo('在途商品不支持编辑');
        return;
      }
      navigateWithParams('/pages/workspace/library/edit/index', params);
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

  const share = async () => {
    Taro.showLoading();
    try {
      const spuDetailInfo = await request.get<IGoodsDetail>('goods-service/goodsSpu/getSpuDetail', {
        id: item.id,
      });
      console.log(spuDetailInfo);
      await shareImage(item.spuImageUrl + '?x-oss-process=image/resize,h_400', 1);
    } catch (err) {
      Taro.hideLoading();
      console.error(err);
      setTimeout(() => {
        Taro.showToast({ title: err ? String(err) : '分享发生错误', icon: 'error' });
      }, 300);
    }
    Taro.hideLoading();
  };

  const handleOptionsClick = useCallback((options: ISwipeActionOption, index: number) => {
    console.log('🚀 ~ handleOptionsClick ~ options:', options);
    if (options.text === '删除') {
      deleteGoods();
    } else if (options.text === '取消寄售') {
      cancelConsignment();
    } else if (options.text === '分享') {
      openSharePanel?.(item.id);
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
      <View className="box-border flex flex-row justify-end w-full h-20 mt-10">
        {showWuyuIcon && (
          <View className="relative">
            {showTips === 'wuyu' && [
              <View className="absolute -top-42 -left-80" key="wuyu-tips-bg">
                <SvgImage name="svg_publish_tips_bg" className="w-108 h-42" />
              </View>,
              <View
                className="absolute px-12 pt-8 text-white -top-42 -left-80 w-108 h-42 text-14"
                key="wuyu-tips-text"
              >
                已发布到物鱼
              </View>,
            ]}
            <View
              className="w-20 h-20 mr-8 overflow-hidden rounded-full"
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
                className="absolute px-12 pt-8 text-white -top-42 -left-80 w-108 h-42 text-14"
                key="xianyu-tips-text"
              >
                已发布到闲鱼
              </View>,
            ]}
            <View
              {...hoverOpacity}
              onClick={e => handleChannelClick(e, 'xianyu')}
              className="w-20 h-20 mr-8 overflow-hidden rounded-full"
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
      <View className="flex flex-row items-center justify-between w-full mt-6 h-17">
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
                className="absolute px-12 pt-8 text-white -top-42 -left-80 w-108 h-42 text-14"
                key="wuyu-tips-text"
              >
                已发布到物鱼
              </View>,
            ]}
            <View
              className="w-20 h-20 mr-8 overflow-hidden rounded-full"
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
      options={currentOptions}
      onClick={handleOptionsClick}
      // disabled={!swipeOptions}
    >
      <View
        className="box-border flex flex-row w-screen px-16 py-12 bg-white shrink-0 border-b-1px tap-white"
        key={item.id}
        hoverStyle={{ backgroundColor: '#efefef' }}
        onClick={handleRowClick}
      >
        {showChecked && (
          <Checkbox
            className="w-20 h-20 mr-8"
            type="default"
            initIsChecked={item.checked}
            checked={item.checked || false}
            onChange={() => onChangeGoodsItem()}
          ></Checkbox>
        )}
        <View className="flex flex-col" style={{ flex: 1 }}>
          <View className="flex flex-row items-center">
            <SFImage className="w-64 h-64 shrink-0" src={item.spuImageUrl} cdnWidth={64} />
            <View className="flex flex-col w-0 ml-10 grow">
              <View className="flex flex-row items-center justify-between">
                <View className="font-semibold text-2C2A2D text-16">{item.brandEnName}</View>
                {isConsignmentGoods && <DeliveryStatus item={item} />}
                {isEntrustedGoods && (
                  <EntrustedDeliveryStatus
                    item={item}
                    isEntrustedWaitReceive={isEntrustedWaitReceive}
                  />
                )}
              </View>
              <Text numberOfLines={2} className="mt-4 text-2C2A2D text-12 text-line-2">
                {item.brandName} {item.goodsName}
              </Text>
              {showPrice && (
                <Text className="mt-4 font-semibold text-12 text-2C2A2D">¥ {item.pubPrice}</Text>
              )}
            </View>
          </View>
          {isOwnGoods && (showWuyuIcon || showXianyuIcon) && renderChannelRow()}
          {isConsignmentGoods &&
            (item.manageStore?.storeName || item.entrusted?.storeName) &&
            renderLocationRow()}
          {isEntrustedGoods && renderEntrustedRow()}
        </View>
      </View>
    </SFSwipeAction>
  );
};

export default React.memo(LibraryGoodsItem);
