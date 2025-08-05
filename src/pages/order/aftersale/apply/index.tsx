/*
 * @Author: bruce
 * @Date: 2025-01-01 17:21:12
 * @FilePath: /seek-fish-taro/src/pages/order/aftersale/apply/index.tsx
 * @Description:
 */

import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import BottomButton from '@/pages/user/components/BottomButton';
import { isIOS, isWeapp } from '@/utils/platform';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { ScrollView, View, Text } from '@tarojs/components';
import React, { useCallback, useMemo } from 'react';
import Checkbox from '@/components/base/Checkbox';
import SFTextarea from '@/components/SFTextarea';
import SFUploader from '@/components/SFUploader';
import classNames from 'classnames';
import InputItem from '@/pages/user/components/InputItem';
import { IRefundGoodsItemFrontend, IRefundInfo, useApplyHook } from './useApplyHook';
import { IOrderListItem, IAfterSaleTypes } from '../../types';
import GoodsItem from './components/GoodsItem';

const RefundGoodsInfo: React.FC<{
  list: IRefundGoodsItemFrontend[];
  info: IOrderListItem;
  rInfo: IRefundInfo;
  onChangeItem: any;
  onSkuChangeCount: any;
  handleChangeRefundAmount: any;
}> = React.memo(
  ({ list, info, rInfo, onChangeItem, onSkuChangeCount, handleChangeRefundAmount }) => {
    return (
      <View className="box-border w-full px-8">
        <View className="box-border w-full px-12 pt-12 pb-16 mt-12 bg-white rounded-4">
          <View className="w-full">
            <Text className="font-semibold text-2C2A2D text-16">选择商品</Text>
            <View className="box-border w-full">
              <View className="box-border w-full pt-12 pb-16 mt-12 bg-white rounded-4">
                {list.length > 0 &&
                  list.map((goodsItem, goodsIndex) => {
                    return (
                      <GoodsItem
                        key={goodsItem.id}
                        goodsItem={goodsItem}
                        goodsIndex={goodsIndex}
                        onChangeItem={onChangeItem}
                        onSkuChangeCount={onSkuChangeCount}
                      />
                    );
                  })}
              </View>
              <View className="box-border w-full">
                <InputItem
                  label="退款金额"
                  value={rInfo.refundAmount}
                  placeholder="请输入"
                  onBlur={handleChangeRefundAmount}
                />
              </View>

              <View className="box-border w-full mt-8 bg-white">
                <Text className="font-semibold text-F53F3F text-12">
                  可修改，最多支持￥{info.amount}，含运费￥{info.shippingAmount}，物鱼宝服务费￥
                  {info.wybAmount}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  },
);

export default function AfterSaleApply() {
  const { containerHeight } = useScrollViewHook({ bottomHeight: 100 });
  const {
    reasonList,
    refundInfo,
    orderInfo,
    AfterSaleTypes,
    curIndex,
    goodsList,
    disabled,
    changeReason,
    handleChangeRemark,
    handleFilesUploaded,
    onSkuChangeCount,
    onChangeItem,
    selectAfterType,
    handleChangeRefundAmount,
    onConfirmApply,
  } = useApplyHook();

  const renderNotice = () => {
    return (
      <View className="box-border flex flex-row w-full py-8 pl-16 bg-FFECE8 pr-11">
        <SvgImage name="svg_warn_refund" className="w-16 h-16 mt-2 mr-6" />
        <Text className="text-F53F3F text-14 w-316">
          请与卖家协商，确认达成一致后填写协商好的退款金额。订单退款成功后不可再次申请退货/退款
        </Text>
      </View>
    );
  };

  const renderAfterTypes = () => {
    return (
      <View className="box-border w-full px-8">
        <View className="box-border w-full px-12 pt-12 pb-16 mt-12 bg-white rounded-4">
          <View className="w-full">
            <Text className="font-semibold text-2C2A2D text-16">选择售后类型</Text>
            <View className="flex flex-row items-center w-full mt-16">
              {AfterSaleTypes.length > 0 &&
                AfterSaleTypes.map((item, index) => {
                  return (
                    <View
                      key={item.code}
                      className={classNames(
                        'flex flex-row items-center justify-center h-32 mr-10 border border-solid w-120 rounded-2 ',
                        curIndex === index ? 'border-F8BF82' : 'border-D7D7D7',
                      )}
                      onClick={() => selectAfterType(item.code, index)}
                    >
                      <Text
                        className={classNames(
                          'font-medium  text-14',
                          curIndex === index ? 'text-F8BF82' : 'text-6A6A6A',
                        )}
                      >
                        {item.label}
                      </Text>
                    </View>
                  );
                })}
            </View>
            {curIndex === 0 && (
              <View className="w-full mt-6">
                <Text className="text-F8BF82 text-12">退款，无需退回商品</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderReasonList = () => {
    return (
      <View className="box-border w-full px-8 mt-12">
        <View className="box-border w-full px-8 pt-12 pb-10 bg-white rounded-4">
          <View className="flex flex-row w-full">
            <Text className="font-semibold text-2C2A2D text-16">原因</Text>
            <Text className="font-semibold text-FF4848 text-16">*</Text>
          </View>
          <View className="w-full mt-8">
            {reasonList.length &&
              reasonList.map((item, index) => {
                return (
                  <View
                    className="flex flex-row items-center h-40 border-b-1px border-F3F5F7"
                    key={item.code}
                  >
                    <Checkbox
                      checked={item.checked}
                      onChange={() => {
                        changeReason(item, index);
                      }}
                    />
                    <Text className="ml-4 font-medium text-14 text-2C2A2D">{item.message}</Text>
                  </View>
                );
              })}
          </View>
        </View>
      </View>
    );
  };

  const renderApplyRemark = () => {
    return (
      <View className="box-border w-full px-8 mt-12">
        <View className="box-border w-full px-8 pt-12 pb-10 bg-white rounded-4">
          <View className="w-full">
            <Text className="font-semibold text-2C2A2D text-16">申请说明</Text>
          </View>
          <View className="w-full mt-8">
            <Text className="text-6A6A6A text-12">请提供资料用于帮助商家尽快审核你的申请</Text>
          </View>
          <SFTextarea
            placeholder="请输入"
            textClassName="h-58 w-full text-14 text-2C2A2D font-medium"
            className="box-border w-full h-64 px-6 py-3 mt-8 bg-F3F5F7 rounded-4"
            maxlength={200}
            value={refundInfo.remark}
            count
            onChange={handleChangeRemark}
          />
          <View className="w-full mt-12">
            <SFUploader
              type="special"
              multiple
              maxCount={9}
              sizeLimit={10 * 1024 * 1024}
              onUploaded={handleFilesUploaded}
            />
          </View>
        </View>
      </View>
    );
  };

  const renderBottom = () => {
    return (
      <View className="flex flex-row items-center justify-center w-full bg-white h-84">
        <View
          className={classNames(
            'flex flex-row items-center justify-center w-339 h-36',
            disabled ? 'bg-BDBDBD' : 'bg-2C2A2D',
          )}
          onClick={onConfirmApply}
        >
          <Text className={classNames('text-16 text-semibold text-white')}>提交申请</Text>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '提交退款申请', showLeftIcon: true, leftIcon: 'back' }}
    >
      <ScrollView
        className={classNames('box-border w-full bg-EFEFEF', isWeapp ? 'pb-12' : '')}
        scrollY
        enableFlex
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
        style={{ height: containerHeight }}
      >
        <View className="box-border h-full pt-8 pb-12">
          {renderNotice()}
          {renderAfterTypes()}
          {orderInfo && (
            <RefundGoodsInfo
              list={goodsList}
              info={orderInfo}
              rInfo={refundInfo}
              onChangeItem={onChangeItem}
              onSkuChangeCount={onSkuChangeCount}
              handleChangeRefundAmount={handleChangeRefundAmount}
            />
          )}
          {renderReasonList()}
          {renderApplyRemark()}
        </View>
      </ScrollView>
      {renderBottom()}
    </SFLayout>
  );
}
