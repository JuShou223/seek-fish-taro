/*
 * @Date: 2025-07-30 21:04:18
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-03 23:38:05
 * @Description: 发起竞拍弹窗组件
 */
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Input, Textarea } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import Taro from '@tarojs/taro';
import SFDateTimePicker from '@/components/SFDateTimePicker'; // 请确认组件路径和名称
import dayjs from 'dayjs';
import { showError } from '@/utils/toast';
import { isWeapp, isRN } from '@/utils/platform';
import { IGoodsDetail } from '../hook';

interface AuctionModalProps {
  isOpen: boolean;
  onClose: () => void;
  productInfo: IGoodsDetail; // 商品信息
  onStartAuction?: (auctionData: {
    spuId?: number; // 你可以传商品ID
    startPrice: number;
    startTimeType?: number;
    startTime?: string;
    endTimeType?: number;
    endTime?: string;
    biddingDesc: string;
  }) => void;
}

const AuctionModal: React.FC<AuctionModalProps> = ({
  isOpen,
  onClose,
  productInfo,
  onStartAuction,
}) => {
  // 基础数据
  const [startingPrice, setStartingPrice] = useState('58000');
  const durationOptions = [
    { label: '24小时后', value: 1 },
    { label: '3天', value: 3 },
    { label: '7天', value: 7 },
  ];
  // 竞拍开始时间类型和自定义时间
  const [startTimeType, setStartTimeType] = useState<number | null>(1);
  const [startTime, setStartTime] = useState<string>(
    dayjs().add(24, 'hour').format('YYYY-MM-DD HH:mm:ss'),
  );
  // 竞拍结束时间类型和自定义时间
  const [endTimeType, setEndTimeType] = useState<number | null>(1);
  const [endTime, setEndTime] = useState<string>(
    dayjs().add(24, 'hour').format('YYYY-MM-DD HH:mm:ss'),
  );
  const [description, setDescription] = useState('');
  const [datePopupShow, setDatePopupShow] = useState(false);
  // 标记当前是选择开始时间还是结束时间
  const [selectingStartTime, setSelectingStartTime] = useState(true);

  useEffect(() => {
    if (startTimeType !== null) {
      // 根据 startTimeType 自动计算 startTime
      // 如果是 1（24小时后），用加小时的方式，其他按天
      const now = dayjs();
      const calculated = startTimeType === 1 ? now.add(24, 'hour') : now.add(startTimeType, 'day');
      setStartTime(calculated.format('YYYY-MM-DD HH:mm:ss'));
    }
  }, [startTimeType]);

  useEffect(() => {
    if (endTimeType !== null) {
      // 结束时间基于开始时间计算比较合理，你可以改为基于 startTime 计算
      // 这里简单演示基于当前时间计算
      const now = dayjs();
      const calculated = endTimeType === 1 ? now.add(24, 'hour') : now.add(endTimeType, 'day');
      setEndTime(calculated.format('YYYY-MM-DD HH:mm:ss'));
    }
  }, [endTimeType]);

  useEffect(() => {
    if (isOpen && productInfo) {
      setStartingPrice(String(productInfo.lowPubPrice || ''));
      setDescription(productInfo.goodsName || '');
    }
  }, [isOpen, productInfo]);

  if (!isOpen) return null;

  const { windowHeight } = Taro.getSystemInfoSync();
  const HEADER_HEIGHT = 56;
  const MODAL_MAX_HEIGHT = windowHeight * 0.8;
  const SCROLL_HEIGHT = MODAL_MAX_HEIGHT - HEADER_HEIGHT; // 减去底部按钮高度
  // 样式单位转换
  const unit = (value: number) => {
    if (isRN) return value;
    if (isWeapp) return `${value}px`; // 或者 `${value}rpx`，看你的设计稿
    return value;
  };

  // 导出样式值
  const modalMaxHeightStyle = unit(MODAL_MAX_HEIGHT);
  const scrollHeightStyle = unit(SCROLL_HEIGHT);
  const headerHeightStyle = unit(HEADER_HEIGHT);

  const formatPrice = (price: number) => `¥${price.toLocaleString()}`;

  const handleStartAuction = () => {
    if (!startingPrice || Number(startingPrice) <= 0) {
      showError('请输入有效的起拍价');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(startingPrice)) {
      showError('价格格式不正确');
      return;
    }

    if (!description || description.trim().length === 0) {
      showError('请输入竞拍描述');
      return;
    }

    if (description.trim().length < 5) {
      showError('描述不能少于5个字');
      return;
    }

    if (onStartAuction) {
      onStartAuction({
        startPrice: Number(startingPrice),
        startTimeType: startTimeType || undefined,
        startTime: startTimeType === null ? startTime : undefined,
        endTimeType: endTimeType || undefined,
        endTime: endTimeType === null ? endTime : undefined,
        biddingDesc: description.trim(),
      });
    }
  };

  // 弹窗中点击选择时间的处理
  const openDatePicker = (isStart: boolean) => {
    setSelectingStartTime(isStart);
    setDatePopupShow(true);
  };

  const handleDateChange = (res: { value: string }) => {
    if (res?.value) {
      if (selectingStartTime) {
        setStartTime(res.value);
        // 选择了具体时间，清空时间类型
        setStartTimeType(null);
      } else {
        setEndTime(res.value);
        setEndTimeType(null);
      }
    }
    setDatePopupShow(false);
  };

  return (
    <View className="pb-0 fixed inset-0 z-50 flex items-end justify-center bg-black-50 h-screen">
      <View
        style={{ height: modalMaxHeightStyle }}
        className="pb-0 fixed bottom-0 bg-white rounded-t-16 w-full flex flex-col overflow-hidden"
      >
        {/* 头部 */}
        <View
          style={{ height: headerHeightStyle }}
          className="flex flex-row justify-between items-center px-16 border-b border-solid border-gray-200"
        >
          <Text className="text-18 font-semibold text-black">发起竞拍</Text>
          <View className="w-24 h-24 flex items-center justify-center" onClick={onClose}>
            <SvgImage name="svg_close" className="w-16 h-16" />
          </View>
        </View>

        {/* 内容区域 */}
        <ScrollView scrollY className="grow" style={{ height: scrollHeightStyle }}>
          <View className="px-16 py-16">
            {/* 商品信息 */}
            <View className="flex flex-row mb-24">
              <View className="w-80 h-80 bg-gray-200 rounded-8 flex items-center justify-center mr-12">
                {productInfo.spuImage ? (
                  <SFImage src={productInfo.spuImage} className="w-full h-full rounded-8" />
                ) : (
                  <Text className="text-12 text-gray-500">Image</Text>
                )}
              </View>
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  className=" text-line-1 text-16 font-medium text-black mb-4"
                >
                  {productInfo.goodsName}
                </Text>
                <View className="flex flex-row items-center mb-4">
                  {productInfo.params?.成色?.[0] && (
                    <View className="bg-FEF2F2 px-6 py-2 rounded-4 mr-8">
                      <Text className="text-12 text-DC2626">{productInfo.params.成色[0]}</Text>
                    </View>
                  )}
                </View>
                <View className="flex flex-row items-center">
                  <Text className="text-20 font-semibold text-1E40AF mr-8">
                    {formatPrice(productInfo.lowPubPrice)}
                  </Text>
                  <Text className="text-14 text-gray-400 line-through">
                    {formatPrice(productInfo.lowMarketPrice)}
                  </Text>
                </View>
              </View>
            </View>

            {/* 竞拍起拍价 */}
            <View className="mb-24">
              <Text className="text-14 font-medium text-gray-700">竞拍起拍价</Text>
              <View className="mt-8 border border-gray-200 border-solid rounded-8 px-12 py-12 flex flex-row items-center">
                <Text className="text-16 text-gray-600 mr-8">¥</Text>
                <Input
                  value={startingPrice}
                  onInput={e => setStartingPrice(e.detail.value)}
                  placeholder="请输入起拍价"
                  type="number"
                  className="flex-1 text-16"
                />
              </View>
            </View>

            {/* 竞拍开始时间类型选择 */}
            <View className="mb-24">
              <Text className="text-14 font-medium text-gray-700">竞拍开始时间类型</Text>
              <View className="flex flex-row mb-12 mt-8">
                {durationOptions.map(option => (
                  <View
                    key={option.value}
                    className={`flex-1 mr-8 py-12 px-16 rounded-8 border border-solid ${
                      startTimeType === option.value ? 'border-1E40AF ' : 'border-gray-200'
                    }`}
                    onClick={() => {
                      setStartTimeType(option.value);
                      // setStartTime('');
                    }}
                  >
                    <Text
                      className={`text-14 text-center ${
                        startTimeType === option.value ? 'text-1E40AF' : ''
                      }`}
                    >
                      {option.label}
                    </Text>
                  </View>
                ))}
              </View>

              <View
                className={`flex-1 py-12 px-16 rounded-8 border border-solid ${startTimeType === null ? 'border-1E40AF' : 'border-gray-200'}`}
                onClick={() => {
                  // setStartTimeType(null);
                  // setStartTime('');
                  openDatePicker(true);
                }}
              >
                <Text
                  className={`text-14 text-left ${startTimeType === null ? 'text-1E40AF' : ''}`}
                >
                  {startTime}
                </Text>
              </View>
              {/* {startTime && (
                <Text className="text-12 text-gray-500 mt-2 ml-4">已选择时间: {startTime}</Text>
              )} */}
            </View>

            {/* 竞拍结束时间类型选择 */}
            <View className="mb-16">
              <Text className="text-14 font-medium text-gray-700">竞拍结束时间类型</Text>
              <View className="flex flex-row mb-12 mt-8">
                {durationOptions.map(option => (
                  <View
                    key={option.value}
                    className={`flex-1 mr-8 py-12 px-16 rounded-8 border border-solid ${
                      endTimeType === option.value ? 'border-1E40AF' : 'border-gray-200'
                    }`}
                    onClick={() => {
                      setEndTimeType(option.value);
                      // setEndTime('');
                    }}
                  >
                    <Text
                      className={`text-14 text-center ${
                        endTimeType === option.value ? 'text-1E40AF' : ''
                      }`}
                    >
                      {option.label}
                    </Text>
                  </View>
                ))}
              </View>
              <View
                className={`flex-1 py-12 px-16 rounded-8 border border-solid ${endTimeType === null ? 'border-1E40AF' : 'border-gray-200'}`}
                onClick={() => {
                  // setEndTimeType(null);
                  // setEndTime('');
                  openDatePicker(false);
                }}
              >
                <Text className={`text-14 text-left ${endTimeType === null ? 'text-1E40AF' : ''}`}>
                  {endTime}
                </Text>
              </View>
              {/* {endTime && (
                <Text className="text-12 text-gray-500 mt-2 ml-4">已选择时间: {endTime}</Text>
              )} */}
            </View>

            {/* 商品描述 */}
            <View className="mb-24">
              <Text className="text-14 font-medium text-gray-700">竞拍描述</Text>
              <View className="mt-8 border border-gray-200 border-solid rounded-8 p-12 relative">
                <Textarea
                  value={description}
                  onInput={e => setDescription(e.detail.value)}
                  placeholder="请描述商品的详细信息..."
                  maxlength={500}
                  className="w-full min-h-120 text-14 leading-20"
                  autoHeight
                />
                <View className="absolute bottom-8 right-12">
                  <Text className="text-12 text-gray-400">{description.length}/500</Text>
                </View>
              </View>
            </View>
            {/* 底部按钮 */}
            <View className="p-16">
              <View
                className="my-16 w-full py-16 bg-1E40AF rounded-8 flex items-center justify-center"
                onClick={handleStartAuction}
              >
                <Text className="text-16 font-semibold text-white">发起竞拍</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* 日期时间选择弹窗 */}
      <SFDateTimePicker
        show={datePopupShow}
        onConfirm={handleDateChange}
        onCancel={() => setDatePopupShow(false)}
        value={selectingStartTime ? startTime : endTime}
        showTime
        separator="-"
      />
    </View>
  );
};

export default AuctionModal;
