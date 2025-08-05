/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/wallet/withdraw/index.tsx
 * @Description:
 */
import { View, Text, Input, Image, ScrollView } from '@tarojs/components';
// import Taro from '@tarojs/taro';
import { useState, useMemo, useEffect, useRef } from 'react';
import SFLayout from '@/layouts';
// import classNames from 'classnames';
// import { navigateTo } from '@/utils/router';
// import { ICardInfo, IPaymentCardInfo, SettingsTypeEnum } from '@/pages/user/types/index';
// import { showSuccess, showError } from '@/utils/toast';
// import { useEventBus } from '@/libs/eventBus';
// import { useUserStore } from '@/store';
import request from '@/utils/request';
import SFEmpty from '@/components/SFEmpty';
// import SvgImage from '@/components/base/SvgImage';

interface IWithDrawRecord {
  bankName: string;
  bankNo: string;
  amount: number;
  attachment: string;
  logoUrl: string;
  updateTime: string;
}

export default function WithDrawRecords() {
  const [records, setRecords] = useState<IWithDrawRecord[]>([]);
  const [empty, setEmpty] = useState(false);
  const pageNo = useRef(1);
  const [total, setTotal] = useState(0);
  const hasMore = useMemo(() => records.length < total, [records, total]);

  const getWithDrawBankList = async () => {
    const data = {
      pageNo: pageNo.current,
      limit: 20,
    };
    const { res, err } = await request.post<{ records: IWithDrawRecord[]; total: number }>(
      'member-service/withdraw/page',
      data,
    );
    if (!err && res) {
      const resRecords = (res.records || []).map(item => ({
        ...item,
        bankNo: item.bankNo || '',
        amount: item.amount || 0,
        logoUrl: JSON.parse(item.attachment || '{}').logoUrl,
      }));
      setRecords(resRecords);
      setTotal(res.total);
      if (pageNo.current === 1) {
        setRecords([...resRecords]);
        if (resRecords.length === 0) {
          setEmpty(true);
        }
      } else {
        setRecords([...records, ...resRecords]);
      }
    }
  };
  useEffect(() => {
    getWithDrawBankList();
  }, []);

  const onScrollToLower = () => {
    console.log('onScrollToLower');
    if (hasMore) {
      pageNo.current += 1;
      getWithDrawBankList();
    }
  };

  const getBankName = (bankName: string, cardNo: string) => {
    return `${bankName}(${cardNo.slice(-4)})`;
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '提现记录', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="w-screen h-screen bg-FAFAFA">
        {empty ? (
          <SFEmpty image="svg_withdraw_empty" text="暂无记录"></SFEmpty>
        ) : (
          <ScrollView
            className="w-full"
            scrollY
            enhanced
            showScrollbar={false}
            // @ts-ignore
            showsVerticalScrollIndicator={false}
            onScrollToLower={onScrollToLower}
          >
            {records.map((item, index) => (
              <View key={index} className="bg-white px-12 py-10">
                <View className="flex flex-row justify-between items-center">
                  <View className="flex flex-row justify-start items-center">
                    <Image src={item.logoUrl} className="w-24 h-24 mr-8" />
                    <Text className="text-14 text-2C2A2D font-semibold">
                      {getBankName(item.bankName, item.bankNo)}
                    </Text>
                  </View>
                  <View className="flex flex-row justify-end items-center">
                    <Text className="text-14 text-2C2A2D font-semibold">
                      {item.amount.toFixed(2)}
                    </Text>
                  </View>
                </View>
                <Text className="ml-2 mt-6 text-10 text-6A6A6A">{item.updateTime}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </SFLayout>
  );
}
