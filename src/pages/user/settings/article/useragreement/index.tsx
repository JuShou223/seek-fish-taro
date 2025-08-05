/*
 * @Author: bruce
 * @Date: 2024-08-11 10:39:57
 * @FilePath: /seek-fish-taro/src/pages/user/settings/article/useragreement/index.tsx
 * @Description: 文章统一页面，管理所有的纯文章页
 */
import { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro, { useRouter } from '@tarojs/taro';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea } from '@/utils/screen';
import SFImage from '@/components/SFImage';
import { defaultAvatar } from '@/pages/user/utils/constant';
import '../index';

export default function SeekFishArticle() {
  const [article, setArticle] = useState<string>('');
  const [title, setTitle] = useState<string>('');

  const { containerHeight } = useScrollViewHook();
  const { params } = useRouter();

  const scrollViewMaxHeight = useMemo(() => {
    return containerHeight;
  }, [containerHeight]);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '用户协议', showLeftIcon: true, leftIcon: 'back' }}
    >
      <ScrollView
        className="w-full"
        style={{ height: scrollViewMaxHeight }}
        scrollY
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="box-border w-full px-16 py-16" style={{ paddingBottom: bottomSafeArea() }}>
          <View className="flex flex-col text-14">
            <Text className="text-14">更新时间：2024年09月27日</Text>
            <Text className="text-14">生效时间：2024年09月27日</Text>
          </View>
          <View className="flex flex-col mt-24 text-14">
            <Text className="text-14">
              在此特别提醒您（用户）在注册成为用户之前，请认真阅读本《用户协议》（以下简称“协议”），确保您充分理解本协议中各条款。您的注册、登录、使用等行为将视为同意并接受本协议各项条款的约束。
              本协议约定物鱼App/小程序与用户之间关于“物鱼App/小程序”（简称“物鱼”）软件服务商的权利和义务。“用户”是指使用本服务的个人或企业。
              本协议可由物鱼随时更新，更新后的协议条款一旦公布即代替原来的协议条款，恕不再另行通知，用户可在物鱼中查阅最新版协议条款。在修改协议条款后，如果用户不接受修改后的条款，请立即停止使用物鱼提供的服务，用户继续使用服务将被视为接受修改后的协议。
            </Text>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">一、账号注册&审核</Text>
            <View className="w-full mt-12">
              <Text className="text-14">
                1、仅支持使用中国大陆的手机号注册物鱼账号。请根据要求完善您的注册信息后并提交物鱼平台审核。只有通过物鱼平台审核的用户才能继续使用物鱼。
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="text-14">
                2、“物鱼App/小程序”系“杭州物鱼网络科技有限公司“提供的产品服务。用户完成注册即表明用户同意授权杭州物鱼网络科技有限公司提取、公开及使用用户的信息。
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="text-14">
                3、在用户注册及使用本服务时，物鱼需要搜集能识别用户身份的个人信息以便服务可以在必要时联系用户，或为用户提供更好的使用体验。物鱼搜集的信息包括但不限于用户的姓名、地址；物鱼同意对这些信息的使用将受限于第三条用户个人隐私信息保护的约束。
              </Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">二、用户个人隐私信息保护</Text>
            <View className="w-full mt-12">
              <Text className="text-14">
                <Text className="font-semibold underline">
                  1、如果杭州物鱼网络科技有限公司发现或收到他人举报或投诉用户违反本协议约定的，杭州物鱼网络科技有限公司有权不经通知随时对相关内容，
                </Text>
                <Text>
                  包括但不限于用户资料、
                  发贴记录进行审查、删除，并视情节轻重对违规账号处以包括但不限于警告、账号封禁
                  、设备封禁 、功能封禁的处罚，且通知用户处理结果。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="text-14">
                <Text className="font-semibold underline">
                  2、因违反用户协议被封禁的用户，可以自行与杭州物鱼网络科技有限公司联系。
                </Text>
                <Text>
                  其中，被实施功能封禁的用户会在封禁期届满后自动恢复被封禁功能。
                  被封禁用户可提交申诉，杭州物鱼网络科技有限公司将对申诉进行审查，并自行合理判断决定是否变更处罚措施。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="font-semibold underline text-14">
                3、用户理解并同意，杭州物鱼网络科技有限公司有权依合理判断对违反有关法律法规或本协议规定的行为进行处罚，
                对违法违规的任何用户采取适当的法律行动，并依据法律法规保存有关信息向有关部门报告等，用户应承担由此而产生的一切法律责任。
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="font-semibold underline text-14">
                4、用户理解并同意，因用户违反本协议约定，导致或产生的任何第三方主张的任何索赔、要求或损失，包括合理的律师费，
                用户应当赔偿杭州物鱼网络科技有限公司与合作公司、关联公司，并使之免受损害。
              </Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">三、用户发布内容规范</Text>
            <View className="w-full mt-12">
              <Text className="text-14">
                1、本条所述内容是指用户使用服务的过程中所制作、上传、复制、发布、传播的任何内容，
                包括但不限于账号头像、名称、用户说明等注册信息及认证资料，或文字、语音、图片、视频、图文等发送、回复或自动回复消息和相关链接页面，
                以及其他使用账号或本服务所产生的内容。
              </Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="text-14">
                2、用户不得利用物鱼账号或本服务制作、上传、复制、发布、传播如下法律、法规和政策禁止的内容：
              </Text>
              <Text className="text-14">(1) 反对宪法所确定的基本原则的；</Text>
              <Text className="text-14">
                (2)危害国家安全，泄露国家秘密，颠覆国家政权，破坏国家统一的；
              </Text>
              <Text className="text-14">(3) 损害国家荣誉和利益的；</Text>
              <Text className="text-14">(4) 煽动民族仇恨、民族歧视，破坏民族团结的；</Text>
              <Text className="text-14">(5) 破坏国家宗教政策，宣扬邪教和封建迷信的；</Text>
              <Text className="text-14">(6)散布谣言，扰乱社会秩序，破坏社会稳定的；</Text>
              <Text className="text-14">
                (7) 散布淫秽、色情、赌博、暴力、凶杀、恐怖或者教唆犯罪的；
              </Text>
              <Text className="text-14">(8) 侮辱或者诽谤他人，侵害他人合法权益的；</Text>
              <Text className="text-14">(9) 含有法律、行政法规禁止的其他内容的信息。</Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="text-14">
                3、用户不得利用物鱼账号或本服务制作、上传、复制、发布、传播如下干扰“服务”正常运营，以及侵犯其他用户或第三方合法权益的内容：
              </Text>
              <Text className="text-14">(1) 含有任何性或性暗示的；</Text>
              <Text className="text-14">(2) 含有辱骂、恐吓、威胁内容的；</Text>
              <Text className="text-14">(3) 含有骚扰、垃圾广告、恶意信息、诱骗信息的； </Text>
              <Text className="text-14">(4) 涉及他人隐私、个人信息或资料的； </Text>
              <Text className="text-14">
                (5) 侵害他人名誉权、肖像权、知识产权、商业秘密等合法权利的；{' '}
              </Text>
              <Text className="text-14">(6)散布谣言，扰乱社会秩序，破坏社会稳定的；</Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">四、免责声明</Text>
            <View className="w-full mt-12">
              <Text className="text-14">
                1、用户在本服务中或通过本服务所传送、发布的任何内容并不反映或代表，也不得被视为反映或代表杭州物鱼网络科技有限公司的观点、
                立场或政策，杭州物鱼网络科技有限公司对此不承担任何责任。
              </Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="text-14">2、用户不得利用“物鱼”账号或本服务进行如下行为：</Text>
              <Text className="text-14">
                (1) 提交、发布虚假信息，或盗用他人头像或资料，冒充、利用他人名义的；
              </Text>
              <Text className="text-14">
                (2) 强制、诱导其他用户关注、点击链接页面或分享信息的；
              </Text>
              <Text className="text-14">(3) 虚构事实、隐瞒真相以误导、欺骗他人的； </Text>
              <Text className="text-14">(4) 利用技术手段批量建立虚假账号的；</Text>
              <Text className="text-14">(5) 利用“物鱼”账号或本服务从事任何违法犯罪活动的； </Text>
              <Text className="text-14">
                (6)
                制作、发布与以上行为相关的方法、工具，或对此类方法、工具进行运营或传播，无论这些行为是否为商业目的；
              </Text>
              <Text className="text-14">
                (7)
                其他违反法律法规规定、侵犯其他用户合法权益、干扰物鱼正常运营或服务未明示授权的行为。
              </Text>
            </View>
          </View>

          <View className="flex flex-col mt-24 text-14">
            <Text className="text-14">
              用户须对利用物鱼账号或本服务传送信息的真实性、合法性、无害性、准确性、有效性等全权负责，与用户所传播的信息相关的任何法律责任由用户自行承担，与杭州物鱼网络科技有限公司无关。如因此给杭州物鱼网络科技有限公司或第三方造成损害的，用户应当依法予以赔偿。杭州物鱼网络科技有限公司提供的服务中可能包括广告，用户同意在使用过程中显示杭州物鱼网络科技有限公司和第三方供应商、合作伙伴提供的广告。除法律法规明确规定外，用户应自行对依该广告信息进行的交易负责。对用户因依该广告信息进行的交易或前述广告商提供的内容而遭受的损失或损害，杭州物鱼网络科技有限公司不承担任何责任。
            </Text>
          </View>

          <View className="flex flex-col mt-24 text-14">
            <Text className="text-14">
              本《协议》版权由杭州物鱼网络科技有限公司所有，杭州物鱼网络科技有限公司保留一切对本《协议》解释的权利。
            </Text>
          </View>
        </View>
      </ScrollView>
    </SFLayout>
  );
}
