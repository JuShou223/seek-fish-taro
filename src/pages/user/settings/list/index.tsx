/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/settings/list/index.tsx
 * @Description: 设置
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import { navigateTo } from '@/utils/router';
import { useCreateWalletStore, useUserStore } from '@/store';
import classNames from 'classnames';
import { useConversationStore } from '@/store/conversation';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { isRN } from '@/utils/platform';
import { useGlobalEvent } from '@/libs/openim/useGlobalEvent';
import { useImChat } from '@/pages/im/hooks/useImChat';
import { SettingsTypeEnum } from '../../types/index';
import KeyValueItem from '../../components/KeyValueItem';

const LogoutBtnPxHeight = 40;

export default function Settings() {
  const settinsList = [
    {
      title: '我的账户',
      show: true,
      marTop: 0,
      subTitleList: [
        { label: '账户安全', id: 1, url: '/pages/user/settings/accountsafe/index' },
        { label: '店铺与设置', id: 2, url: '/pages/user/settings/storeset/index' },
        {
          label: '支付设置',
          id: 3,
          url: `/pages/user/wallet/settings/index?settingPageType=${SettingsTypeEnum.PAY_MENT}`,
        },
        {
          label: '提现设置',
          id: 4,
          url: `/pages/user/wallet/settings/index?settingPageType=${SettingsTypeEnum.WITHDRAW}`,
        },
        { label: '地址库', id: 5, url: '/pages/user/address/index' },
        {
          label: '商品搬家',
          id: 6,
          url: '/pages/user/goodsMove/index',
        },
      ],
    },
    {
      title: '',
      show: isRN,
      marTop: 17,
      subTitleList: [
        { label: '隐私设置', id: 11, url: '/pages/user/settings/privacysettings/index' },
        { label: '消息设置', id: 12, url: '/pages/user/settings/messagesettings/index' },
      ],
    },
    {
      title: '',
      show: true,
      marTop: 40,
      subTitleList: [{ label: '关于物鱼', id: 111, url: '/pages/user/settings/aboutus/index' }],
    },
  ];

  const { containerHeight } = useScrollViewHook();
  const { onLoginOutOpenIM } = useGlobalEvent();

  const userStore = useUserStore();
  const conversationStore = useConversationStore();

  const gotoPage = (url: string) => {
    navigateTo({ url });
  };

  const createWalletStore = useCreateWalletStore(); // Info全局对象

  const handleLogout = async () => {
    createWalletStore.resetForm(); // 清空开通物鱼钱包的表单
    await onLoginOutOpenIM();
    await userStore.logout();
    await conversationStore.updateConversationList([]);
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '设置', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="w-full h-full bg-F3F5F7">
        <View className="box-border">
          <View className="box-border w-full">
            {settinsList.map((item, index) => {
              return (
                item.show && (
                  <View
                    className="box-border w-full px-16 bg-white"
                    key={index}
                    style={{ marginTop: item.marTop }}
                  >
                    {item.title.length > 0 && (
                      <View className="mb-16">
                        <Text className="font-semibold text-black text-16">{item.title}</Text>
                      </View>
                    )}
                    {item.subTitleList.map(subItem => {
                      return (
                        <KeyValueItem
                          key={String(subItem.id)}
                          label={subItem.label}
                          handleAction={() => gotoPage(subItem.url)}
                        />
                      );
                    })}
                  </View>
                )
              );
            })}
          </View>
          <View
            className={classNames(
              'flex flex-row items-center justify-center w-full bg-white mt-17',
              `h-${LogoutBtnPxHeight}`,
            )}
            onClick={handleLogout}
          >
            <Text className="font-medium text-2C2A2D text-14">退出登录</Text>
          </View>
        </View>
      </View>
    </SFLayout>
  );
}
