/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/refund/index.tsx
 * @Description: 申请退款，一期该页面废弃
 */
import { View, Text, Image, ScrollView, Input, Textarea } from '@tarojs/components';
import { useEffect, useState, useCallback } from 'react';
import SFLayout from '@/layouts';
import DetailGoodsItem from '@/pages/order/componnets/DetailGoodsItem';
import ReasonList from '@/pages/order/componnets/ReasonList';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';

const mockData = {
  orderStateName: '待付款',
  orderState: 0,
  orderNo: '999999999',
  settlementTypeName: '支付宝',
  shippingName: '江老大',
  shippingPhone: 13890001234,
  shippingCountry: '中国大陆',
  shippingProvince: '浙江省',
  shippingCity: '杭州市',
  shippingDistrict: '西湖区',
  shippingAddress: '湖滨银泰',
  storeLogo: 'https://img.ff14.space/img/2024/0723-TZScqI.png',
  storeName: '卖家信息',
  amount: 43500,
  shippingAmount: 0,
  wybAmount: 0,
  discountAmount: 0,
  payAmount: 43500,
  gmtCreate: '2024年8月14日',
  id: 1,
  orderId: 'W1',
  skuPic: 'https://img.ff14.space/img/2024/0723-TZScqI.png',
  price: 14500,
  quantity: 1,
  skuName: 'CHANNEL',
  isWyb: false,
  skuProperties: '香奈儿 1233455677小羊皮绗缝双翻盖 黑色A 款 品牌序列号1403743',
};

export default function RefundPage() {
  const [refundInfo, setRefundInfo]: any = useState({});
  const [count, setCount] = useState('');
  const [explainText, setExplainText] = useState('');
  const [inputStyle, setInputStyle] = useState({});
  const [disabled, setDisabled] = useState(true);

  const calculateInputWidth = len => {
    return len * 9 + 'px';
  };

  const handleCountChange = useCallback((value: any) => {
    let newVal = value;
    if (Number(value) >= Number(refundInfo.amount)) {
      newVal = refundInfo.amount;
    }
    setCount(value);
    setInputStyle({ width: calculateInputWidth(value.length) });
  }, []);

  const handleExplainTextChange = useCallback((value: any) => {
    setExplainText(value);
  }, []);

  const ReuiredTitleItem: React.FC<{ title: string; isRequired?: boolean }> = ({
    title,
    isRequired = true,
  }) => {
    return (
      <View className="box-border flex flex-row items-center py-10">
        <Text className="font-medium text-2C2A2D text-14">{title}</Text>
        {isRequired && <Text className="font-medium text-FF4848 text-14">*</Text>}
      </View>
    );
  };

  useEffect(() => {
    setRefundInfo(mockData);
    setCount(String(mockData.amount));
    setInputStyle({ width: calculateInputWidth(String(mockData.amount).length) });
  }, []);

  const renderGoodsInfo = () => {
    return (
      <View className="box-border w-full px-8 py-16 bg-white rounded-4 ">
        <DetailGoodsItem goodsItem={refundInfo} showButton={false} />
        <View className="flex flex-row items-center justify-between border-b-1px">
          <ReuiredTitleItem title="申请退款金额" />
          <View className="flex flex-row items-center justify-end">
            <Text className="mr-8 font-semibold text-2C2A2D text-14">¥</Text>
            <Input
              value={count}
              type="number"
              onInput={e => handleCountChange(e.detail.value)}
              style={inputStyle}
              className="box-border w-20 px-3 text-14"
            />
          </View>
        </View>
        <View className="flex flex-row items-center mt-6">
          <SvgImage name="svg_refund_qs" className="w-12 h-12 mr-6" />
          <Text className="text-6A6A6A text-12">退款金额不能超过￥41450.00</Text>
        </View>
      </View>
    );
  };

  const renderRefundReason = () => {
    return (
      <View className="box-border w-full px-8 py-16 mt-12 bg-white rounded-4">
        <ReuiredTitleItem title="请选择退款原因" />
        <ReasonList />
      </View>
    );
  };

  const renderExplain = () => {
    return (
      <View className="box-border w-full px-8 py-16 mt-12 bg-white rounded-4">
        <ReuiredTitleItem title="申请说明" isRequired={false} />
        <View className="relative w-full h-107">
          <Textarea
            placeholder="请填写"
            value={explainText}
            onInput={e => handleExplainTextChange(e.detail.value)}
            className="box-border absolute w-full px-8 py-12 h-107 text-14 bg-F3F5F7"
          />
          <View className="absolute flex flex-row items-center left-8 bottom-8 ">
            <SvgImage name="svg_refund_camera" className="w-14 h-13" />
            <Text className="ml-6 text-2C2A2D text-12">添加图片</Text>
          </View>
        </View>
      </View>
    );
  };

  const rederBottomBtn = () => {
    const btnClass = classNames(
      'w-full flex flex-row items-center justify-center font-medium text-white  text-16 h-38 rounded-4',
      disabled ? 'bg-D7D7D7' : 'bg-black',
    );

    return (
      <View className="box-border fixed bottom-0 left-0 flex flex-row items-center justify-center w-full px-16 bg-white h-60 safe-bottom">
        <View className={btnClass}>提交申请</View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '申请退款', showLeftIcon: true, leftIcon: 'back' }}
    >
      <ScrollView className="box-border flex flex-col w-screen h-screen" scrollY enableFlex>
        <View className="px-16 pt-16 pb-76 bg-EFEFEF">
          {renderGoodsInfo()}
          {renderRefundReason()}
          {renderExplain()}
          {rederBottomBtn()}
        </View>
      </ScrollView>
    </SFLayout>
  );
}
