/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/settings/accountsafe/index.tsx
 * @Description: 账号安全
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import { navigateTo } from '@/utils/router';
import { useUserStore } from '@/store';
import { useEffect, useState } from 'react';
import SvgImage from '@/components/base/SvgImage';

interface IListItem {
  id: number;
  label: string;
  value: number | string;
  hasValue: boolean;
  url: string;
}

export default function AccountSafe() {
  const [phoneNumber, setPhoneNumber] = useState(0);

  const userStore = useUserStore();

  const list: IListItem[] = [
    {
      id: 1,
      label: '手机号码',
      value: phoneNumber,
      hasValue: true,
      url: '/pages/user/settings/phoneverify/index',
    },
    {
      id: 2,
      label: '账号注销',
      value: '',
      hasValue: false,
      url: '/pages/user/settings/closeaccount/index',
    },
  ];

  const getInitInfo = async () => {
    const res: any = await userStore.initUserInfo();
    setPhoneNumber(res.registerPhone);
  };

  const maskMiddleFour = str => {
    if (!str) return;
    if (str.length < 8) {
      return str;
    }
    const start = str.slice(0, 3);
    const end = str.slice(-4);
    return start + '****' + end;
  };

  const LabelValueItem = ({ label, value, url }) => {
    const gotoPage = () => {
      navigateTo({
        url,
      });
    };

    return (
      <View
        className="flex flex-row items-center justify-between w-full h-40 border-b-1px"
        onClick={() => gotoPage()}
      >
        <Text className="font-medium text-2C2A2D text-14">{label}</Text>
        <View className="flex flex-row items-center justify-end">
          <Text
            className={`${value ? 'text-2C2A2D font-semibold' : 'text-BDBDBD font-medium'} text-14 mr-6`}
          >
            {value}
          </Text>
          <SvgImage name="svg_right-arrow" className="h-12 w-7" />
        </View>
      </View>
    );
  };

  useEffect(() => {
    getInitInfo();
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '账号与安全', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="w-full h-screen">
        <View className="box-border w-full px-16">
          <LabelValueItem
            label="手机号码"
            value={maskMiddleFour(phoneNumber)}
            url={`/pages/user/settings/phoneverify/index?mobile=${phoneNumber}`}
          />
          <LabelValueItem label="账号注销" value="" url="/pages/user/settings/closeaccount/index" />
        </View>
      </View>
    </SFLayout>
  );
}
