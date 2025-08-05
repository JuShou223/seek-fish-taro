import { IGlobalComponent } from '@/types/global';
import { View, Text, Image } from '@tarojs/components';
import SFKeyValue from '@/components/SFKeyValue';
import React from 'react';
import { navigateTo } from '@/utils/router';
import { InfoData } from '../type';

interface IProps extends IGlobalComponent {
  infoData: InfoData;
  openBarCode: any;
  cardClass: string;
}

const GoodsOtherInfoCard: React.FC<IProps> = ({ infoData, cardClass, openBarCode }) => {
  const getValueByKeys = (keyList: string[], data: any) => {
    if (
      data &&
      typeof data === 'object' &&
      Object.keys(data).includes(keyList[0]) &&
      data[keyList[0]] !== undefined
    ) {
      if (keyList.length > 1) {
        if (typeof data[keyList[0]] !== 'object') return null;
        return getValueByKeys(keyList.slice(1), data[keyList[0]]);
      } else {
        return data[keyList[0]];
      }
    } else {
      return null;
    }
  };
  const toSpecDetail = () => {
    navigateTo({
      url: `/pages/workspace/library/specDetail/index?spuId=${infoData.spuId}`,
    });
  };
  const Items = () => {
    let keyValues: any[];
    if (infoData.specName?.length > 0) {
      // 多规格
      keyValues = [
        { name: '商品来源', key: 'categoryName' },
        { name: '商品规格', key: 'specName' },
        { name: '寄售价', key: 'consignmentLowAmount,consignmentHigAmount' },
        { name: '公价', key: 'lowPubPrice,highPubPrice' },
        { name: '商品状态', key: 'consignmentStateDesc' },
      ];
    } else {
      // 单规格
      keyValues = [
        { name: '商品来源', key: 'categoryName' },
        { name: '寄售价', key: 'consignmentLowAmount,consignmentHigAmount' },
        { name: '公价', key: 'lowPubPrice,highPubPrice' },
        { name: '寄售码', key: 'consignmentNo' },
        { name: '商品编码', key: 'goodsCode' },
        { name: '条形码', key: 'barCode' },
      ];
      if (['WAIT_SHIP'].includes(infoData.consignmentState)) {
        keyValues.push({ name: '待发货', key: 'waitdeliveNum' });
      }
      if (['WAIT_RECEIVE'].includes(infoData.consignmentState)) {
        keyValues.push({ name: '在途', key: 'passagenum' });
      }
      if (['COMPLETED', 'FINISH'].includes(infoData.consignmentState)) {
        keyValues.push({ name: '寄售中', key: 'consigningnum' });
        keyValues.push({ name: '已结算', key: 'settlednum' });
        keyValues.push({ name: '已取消', key: 'cancelnum' });
      }
      keyValues.push({ name: '商品状态', key: 'consignmentStateDesc' });
      keyValues.push({ name: '规格', key: 'attachment' });
    }
    return keyValues
      .filter(item => {
        if (item.key.includes('.')) {
          const keyVal = getValueByKeys(item.key.split('.'), infoData);
          return keyVal !== null;
        } else if (item.key.includes(',')) {
          const keys = item.key.split(',');
          for (const key of keys) {
            if (!Object.keys(infoData).includes(key)) return false;
          }
          return true;
        } else {
          return Object.keys(infoData).includes(item.key);
        }
      })
      .map(item => {
        const { name, key } = item;
        let Content;
        let BottomContent;
        if (key === 'categoryName') {
          Content = () => (
            <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
              <Text className="text-14 text-2C2A2D">寄售商品</Text>
            </View>
          );
        } else if (key === 'consignmentLowAmount,consignmentHigAmount') {
          Content = () => (
            <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
              <Text className="text-14 text-2C2A2D mr-5 font-semibold">¥</Text>
              {infoData.consignmentLowAmount === infoData.consignmentHigAmount ? (
                <Text className="text-14 text-2C2A2D">{infoData.consignmentLowAmount}</Text>
              ) : (
                <Text className="text-14 text-2C2A2D">
                  {infoData.consignmentLowAmount} - {infoData.consignmentHigAmount}
                </Text>
              )}
            </View>
          );
        } else if (key === 'lowPubPrice,highPubPrice') {
          Content = () => (
            <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
              <Text className="text-14 text-2C2A2D mr-5 font-semibold">¥</Text>
              {infoData.lowPubPrice === infoData.highPubPrice ? (
                <Text className="text-14 text-2C2A2D">{infoData.lowPubPrice}</Text>
              ) : (
                <Text className="text-14 text-2C2A2D">
                  {infoData.lowPubPrice} - {infoData.highPubPrice}
                </Text>
              )}
            </View>
          );
        } else if (key === 'specName') {
          Content = () =>
            infoData.specName?.length ? (
              <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
                <View
                  className="px-10 py-4 rounded-4 flex"
                  style="border: 1px solid #F8BF82"
                  onClick={toSpecDetail}
                >
                  <Text className="text-12 text-F8BF82">查看规格</Text>
                </View>
              </View>
            ) : (
              <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
                <Text className="text-14 text-2C2A2D">--</Text>
              </View>
            );
          BottomContent = () =>
            infoData.specName?.length ? (
              <View className="pb-10">
                {infoData.specName.map((specNameItem, specNameIndex) => (
                  <View key={specNameIndex}>
                    <Text className="text-12">
                      <Text>{specNameItem}：</Text>
                      <Text>{infoData.specPoolList[specNameIndex].join('、')}</Text>
                    </Text>
                  </View>
                ))}
              </View>
            ) : null;
        } else if (key === 'barCode') {
          infoData.barCode &&
            (Content = () => (
              <View className="flex flex-row items-center h-48" onClick={openBarCode}>
                <Image src={infoData.barCode} className="bg-FFFFFF h-27 w-80" />
              </View>
            ));
        } else {
          Content = () => (
            <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
              <Text className="text-14 text-2C2A2D">{infoData[key]}</Text>
            </View>
          );
        }
        return (
          <SFKeyValue
            title={name}
            titleStyle={{ fontSize: 16 }}
            key={key}
            bottomContent={BottomContent ? BottomContent() : null}
          >
            {Content ? Content() : <Text></Text>}
          </SFKeyValue>
        );
      });
  };
  return <View className={cardClass}>{Items()}</View>;
};

export default React.memo(GoodsOtherInfoCard);
