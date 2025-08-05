/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/LogisticsStepItem.tsx
 * @Description: 单个物流足迹
 */
import React, { useMemo, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import { type INodeListItem, PACKAGE_TYPE_ENUM } from '@/pages/order/types/index';
import { splitTextByNumber, findPhoneNumbersAndClassify } from '@/utils/tools';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import './index.scss';

export interface INewNodeListItem extends INodeListItem {
  nodeFileList: string[];
  forwardLogisticsNo: null;
  returnLogisticsNo: string;
  forwardLogisticsCode: string;
  returnLogisticsCode: string;
  shippingNodeState: string;
}

interface ILogisticsStepItem {
  item: Partial<INewNodeListItem>;
  index: number;
  numClass?: string; // 文案中的数字class
  limitPhone?: boolean; // 是否允许拨打电话
  numIndex?: number; // 对应的索引中的数字会特殊处理，否则原样展示
  noPadding?: boolean;
  packageType?: PACKAGE_TYPE_ENUM;
}

const LogisticsStepItem: React.FC<ILogisticsStepItem> = ({
  item,
  index,
  numClass,
  limitPhone = false,
  numIndex = -1,
  noPadding = false,
  packageType = PACKAGE_TYPE_ENUM.SELLER_PACKAGE,
}) => {
  const [curIndex, setCurIndex] = useState(0);
  const { params } = Taro.useRouter();

  const logisticsNo = useMemo(() => {
    console.log(
      'return item.forwardLogisticsNo || item.returnLogisticsNo;',
      item.forwardLogisticsNo || item.returnLogisticsNo,
    );
    return item.forwardLogisticsNo || item.returnLogisticsNo;
  }, [item.forwardLogisticsNo, item.returnLogisticsNo]);

  const logisticsCode = useMemo(() => {
    return item.forwardLogisticsCode || item.returnLogisticsCode;
  }, [item.forwardLogisticsCode, item.returnLogisticsCode]);

  const ViewLogisticsStep = () => {
    navigateTo({
      url: `/pages/order/logistics/index?orderNo=${params?.orderNo}&shippingNo=${logisticsNo}&shippingCompanyCode=${logisticsCode}&packageType=${packageType}`,
    });
  };

  const makePhoneCall = (e: any, phoneNumber) => {
    if (limitPhone) return;
    e.stopPropagation?.();
    Taro.makePhoneCall({
      phoneNumber,
    }).catch((err: any) => {
      Taro.showToast({ title: '拨打电话失败', icon: 'error' });
    });
  };

  const renderStepContent = (content, num) => {
    return (
      <>
        <View className="flex flex-row justify-between mt-4">
          {/* 匹配数字 */}
          {num > -1 && (
            <Text className="flex mt-4 text-6A6A6A text-10">
              <Text>{splitTextByNumber(item.context)[0]}</Text>
              <Text
                className={classNames(
                  numClass && numIndex === index ? numClass : '',
                  !numClass ? 'text-007AFF' : '',
                )}
                onClick={e => makePhoneCall(e, splitTextByNumber(item.context)[1])}
              >
                {splitTextByNumber(item.context)[1]}
              </Text>
              {splitTextByNumber(item.context)?.length === 3 && (
                <Text>{splitTextByNumber(item.context)[2]}</Text>
              )}
            </Text>
          )}
          {/* 匹配所有手机号 */}
          {num === -1 && (
            <Text className="flex flex-row flex-wrap">
              {findPhoneNumbersAndClassify(content).length > 0 &&
                findPhoneNumbersAndClassify(content).map((telItem, telIndex) => {
                  return (
                    <>
                      {((telItem.type === 'phone' && String(telItem.label).length <= 7) ||
                        telItem.type === 'text') && (
                        <Text className="text-6A6A6A text-10">{telItem.label}</Text>
                      )}
                      {telItem.type === 'phone' && String(telItem.label).length > 7 && (
                        <Text
                          className="text-007AFF text-10 "
                          onClick={e => makePhoneCall(e, telItem.label)}
                        >
                          {telItem.label}
                        </Text>
                      )}
                    </>
                  );
                })}
            </Text>
          )}
          {item.shippingNodeState && (
            <View className="box-border flex flex-row items-center justify-center px-12 pt-1 text-center border border-solid h-19 border-BDC5CD rounded-4 bg-fff">
              <Text className="font-medium text-10 text-2C2A2D" onClick={() => ViewLogisticsStep()}>
                查看物流
              </Text>
            </View>
          )}
        </View>
      </>
    );
  };

  const previewImage = (fileList, current) => {
    Taro.previewImage({ urls: fileList, current });
  };

  return (
    <View key={index} className="box-border relative">
      <View
        className="absolute top-0 w-8 h-8 rounded-full bg-2C2A2D z-1"
        style={{ left: -4 }}
      ></View>
      <View
        className={classNames(
          'box-border flex flex-col w-full pl-12 border-dashed border-l-1px border-D7D7D7',
          noPadding ? 'pb-0' : 'pb-22',
        )}
      >
        <Text className="font-semibold text-black text-12">{item.status}</Text>
        {renderStepContent(item.context, numIndex)}

        <Text className="mt-4 text-6A6A6A text-10">{item.time}</Text>
        <View className="flex flex-row items-center mt-4">
          {item.nodeFileList &&
            item.nodeFileList.length > 0 &&
            item.nodeFileList?.map((imageItem, imageIndex) => {
              return (
                <View
                  key={imageItem}
                  className="mr-8 w-60 h-60 rounded-2"
                  onClick={() => previewImage(item.nodeFileList, imageItem)}
                >
                  <Image src={imageItem} className="w-full h-full" />
                </View>
              );
            })}
        </View>
      </View>
    </View>
  );
};

export default React.memo(LogisticsStepItem);
