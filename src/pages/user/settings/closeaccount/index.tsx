/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/settings/closeaccount/index.tsx
 * @Description: 账号安全
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { useMemo } from 'react';
import request from '@/utils/request';
import { useCreateWalletStore, useUserStore } from '@/store';
import SvgImage from '@/components/base/SvgImage';
import BottomButton from '../../components/BottomButton';

interface IListItem {
  id: number;
  label: string;
  value: number | string;
  hasValue: boolean;
  url: string;
}

const btnHeight = 54;
const btnPadding = 39;

export default function AccountClose() {
  const contentList = [
    {
      id: 1,
      content: '所有的采购和售卖订单均已确认收货/已取消/已退款。',
    },
    {
      id: 2,
      content: '所有的售卖订单均已完成结算。 ',
    },
    {
      id: 3,
      content: '物鱼钱包余额为0，没有金额剩余和金额负数。',
    },
    {
      id: 4,
      content: '我的寄售商品均为已取消或已结算',
    },
    {
      id: 5,
      content: '所有受托结算均已取消或已完成',
    },
  ];

  const userStore = useUserStore();

  const { containerHeight } = useScrollViewHook();

  const { containerHeight: scrollViewHeight } = useScrollViewHook({
    topHeight: 0,
    bottomHeight: 128,
  });

  const KeyValueWorld: React.FC<{ content: string }> = ({ content }) => {
    return (
      <View className="flex flex-row">
        <View className="w-4 h-4 mt-8 mr-4 rounded-full bg-2C2A2D"></View>
        <Text className="text-2C2A2D text-14">{content}</Text>
      </View>
    );
  };

  const createWalletStore = useCreateWalletStore(); // Info全局对象
  const renderBottomBtn = () => {
    const handleSaveClick = async () => {
      createWalletStore.resetForm(); // 清空开通物鱼钱包的表单
      const { res, err } = await request.post('member-service/users/deleteAccount');
      if (!err) {
        Taro.showToast({ title: '账号注销成功', icon: 'none' });
        setTimeout(() => {
          userStore.logout();
        }, 1000);
      }
      console.log('确定注销');
    };
    return <BottomButton btnText="确定注销" onConfirm={handleSaveClick} />;
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '注销账号', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-screen h-full px-20 pt-12 bg-FAFAFA">
        <View style={{ height: scrollViewHeight }}>
          <View className="flex flex-row items-center justify-center w-full">
            <SvgImage name="svg_warning" className="w-48 h-48" />
            <Text className="font-medium text-2C2A2D text-16 ml-18">注销当前账号</Text>
          </View>
          <View className="mt-16 ">
            <Text className="text-14 text-2C2A2D">
              一旦提交账号注销，所有信息将立即执行删除并永久无法找回，请谨慎操作。
            </Text>
          </View>
          <View className="box-border w-full mt-20 rounded-2 bg-F3F5F7 px-11 py-22">
            <View className="w-full ">
              <Text className="font-medium text-2C2A2D text-14">
                注销账号前，请确认你已满足以下条件：
              </Text>
            </View>
            {contentList.length &&
              contentList.map(item => {
                return <KeyValueWorld content={item.content} key={item.id} />;
              })}
          </View>
        </View>
        {renderBottomBtn()}
      </View>
    </SFLayout>
  );
}
