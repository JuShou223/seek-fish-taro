import SFLayout from '@/layouts';
import { hoverOpacity } from '@/style/tools';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';

export default function QuestionDetail(props: any, b: any) {
  const router = useRouter();
  const index = Number(router.params.index);
  const list = [
    {
      title: '收不到验证码',
      detail: `若因收不到验证码无法登录，可尝试使用密码登录。

若仍无法解决，可能是以下原因：

1、请检查输入的手机号是否正确；

2、手机安全软件是否拦截；

3、收件箱过满或手机内存不够，清空后重启重新尝试；

4、所处地区信号不好或接收短信的时间点手机处于关机状态；

5、双卡双待手机，AB卡槽是否正确安放（可尝试更换AB卡位重试）

6、手机欠费/停机。`,
    },
    {
      title: '手机号码已不用，无法登录或换绑',
    },
    {
      title: '手机号码被别人注册了',
      detail: `1、可能是您之前提供过验证码给他人登录使用；

2、若您是新购买的手机号，可能是运营商二次放号导致。`,
    },
  ];

  if (!list[index]) {
    return <View>Error</View>;
  }
  const data = list[index];
  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: data.title, showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="flex flex-col w-full px-16 pt-16 box-border">
        {!!data.detail && <Text className="text-14 text-2C2A2D">{data.detail}</Text>}
        {!data.detail && (
          <Text className="text-14 text-2C2A2D">
            因手机号注销或已不用等原因，导致您的手机号无法接收验证码，请尝试：{'\n\n'}1、致电 
            <Text
              {...hoverOpacity}
              className="text-007AFF"
              onClick={() => Taro.makePhoneCall({ phoneNumber: '0571-85805537' })}
            >
              0571-85805537
            </Text>
             修改手机号；
          </Text>
        )}
      </View>
    </SFLayout>
  );
}
