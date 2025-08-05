import Divider from '@/components/base/Divider';
import SFLayout from '@/layouts';
import { hoverOpacity } from '@/style/tools';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import React from 'react';
import SvgImage from '@/components/base/SvgImage';
import { navigateTo } from '@/utils/router';

const KeyValueRow: React.FC<{ title: string; phone?: string; onClick?: () => void }> = React.memo(
  ({ title, phone, onClick }) => {
    return (
      <View
        className="flex flex-row justify-between items-center w-full h-48"
        {...hoverOpacity}
        onClick={onClick}
      >
        <View className="flex flex-row items-center">
          <Text className="text-14 text-2C2A2D font-medium">{title}</Text>

          {phone && (
            <Text
              className="text-14 text-007AFF font-medium"
              onClick={() => {
                Taro.makePhoneCall({
                  phoneNumber: phone,
                }).catch(e => {
                  Taro.showToast({ title: '拨打电话失败', icon: 'error' });
                });
              }}
            >
              {phone}
            </Text>
          )}
        </View>
        {onClick && <SvgImage name="svg_login_right-arrow" className="w-24 h-24" />}
      </View>
    );
  },
);

export default function QuestionList() {
  const list = [
    {
      title: '收不到验证码',
    },
    {
      title: '手机号码已不用，无法登录或换绑',
    },
    {
      title: '手机号码被别人注册了',
    },
    {
      title: '有其他问题？可致电 ',
      phone: '0571-85805537',
    },
  ];

  const handleRowClick = (index: number) => {
    navigateTo({
      url: `/pages/login/question/detail/index?index=${index}&title=${list[index].title}`,
    });
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '登录遇到问题', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="flex flex-col w-full px-16 pt-28 box-border">
        {list.map((item, index) => {
          return [
            <KeyValueRow
              key={item.title}
              title={item.title}
              phone={item.phone}
              onClick={index !== 3 ? () => handleRowClick(index) : undefined}
            />,
            <Divider key={item.title + '--divider'} />,
          ];
        })}
      </View>
    </SFLayout>
  );
}
