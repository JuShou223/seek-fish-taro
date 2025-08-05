/*
 * @Author: bruce
 * @Date: 2024-08-11 10:39:57
 * @FilePath: /seek-fish-taro/src/pages/user/settings/article/buyernotice/index.tsx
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
      navigationOptions={{ title: '买家须知', showLeftIcon: true, leftIcon: 'back' }}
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
          <View className="flex flex-col w-full">
            <View className="flex flex-col mt-24 text-14">
              <Text className="font-semibold underline text-14">
                本协议由您（以下或称“买家”）与杭州物鱼网络科技有限公司（以下简称“我们”或“物鱼App/小程序”或“物鱼平台”）共同缔结。
              </Text>
            </View>
            <View className="flex flex-col mt-24 text-14">
              <Text className="font-semibold underline text-14">
                请您在提交订单前谨慎完整的阅读以下买家须知（以下简称“规则”），并确保您在完全知情并接受本规则的情况下提交订单购买商品。您在接受本规则之前，请您仔细阅读全部条款内容，特别是免除或限制责任的条款、法律适用和争议解决条款等用粗体标识的条款，您需要重点阅读。如您不同意或不理解本规则内容的，您应停止提交订单。如您继续提交订单，则视为您认可并同意本规则的全部内容。
              </Text>
            </View>
            <View className="flex flex-col mt-24 text-14">
              <Text className="font-semibold underline text-14">
                本协议的订立、履行、效力、解释及争议的解决均适用《中华人民共和国民法典》及中华人民共和国其它相关法律法规。因订立或执行本协议而产生的任何争议，双方应协商解决。若协商不能解决，双方同意提交杭州市滨江区人民法院诉讼解决。
              </Text>
            </View>
          </View>
          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="text-14">目录：</Text>
            <Text className="text-14">一、交易模式及流程</Text>
            <Text className="text-14">二、发货时效</Text>
            <Text className="text-14">三、商品查验</Text>
            <Text className="text-14">四、退换货</Text>
            <Text className="text-14">五、免责声明</Text>
            <Text className="text-14">六、其他</Text>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">一、交易模式及流程</Text>
            <View className="w-full mt-12">
              <Text className="text-14">
                1、物鱼App(本规则项下特指杭州物鱼网络科技有限公司)为物鱼买方和卖方用户提供物品交易场所，并据此收取相应服务费。
              </Text>
              <Text className="underline semibold text-14">
                因此物鱼App/小程序仅为电子商务平台经营者，并非商品销售主体。
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="text-14">
                2、交易流程：物鱼平台的交易分为商家直发和物鱼平台提供担保服务（以下简称“物鱼宝”）。
              </Text>
              <View className="flex flex-col w-full">
                <Text className="underline semibold text-14">
                  商家直发交易流程：买家支付完成后，商品由卖家直接发货给买家。
                </Text>
                <Text className="underline semibold text-14">
                  物鱼宝交易流程：买家下单表示买家同意委托物鱼及其合作的第三方服务商对于卖家出售的商品进行查验。买家支付完成后，卖家将商品发货至物鱼平台提供的物鱼基地地址，经平台查验和鉴别通过后再发货至买家。鉴定无法通过的商品将自动根据卖家提供的默认退货地址安排退回，并在退货包裹寄出后，平台自动将相应款项退还给买家。具体以商品详情页或交易页面展示为准。
                </Text>
              </View>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">二、发货时效</Text>
            <View className="w-full mt-12">
              <Text className="underline semibold text-14">
                1、发货时效：买家支付完成后，卖家将自行安排发货。若卖家由于缺货导致无法正常发货，可自行联系买家发起“申请退款”。
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="underline semibold text-14">
                2、卖家未发货前，买家可随时申请退款。
              </Text>
            </View>
            <View className="w-full mt-12">
              <Text className="text-14">
                3、物鱼平台深度对接快递100（https://www.kuaidi100.com）物流查询服务，所有卖家直发或物鱼宝转寄的包裹，将实时上传物流信息到物鱼。
              </Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">三、商品查验</Text>
            <View className="w-full mt-12">
              <Text className="underline semibold text-14">
                1、如平台在查验商品时发现商品查验不通过，买家同意授权平台为保护买家利益，有权关闭交易订单，并将商品退还卖家，将货款退还买家。查验不通过的情况包括但不限于以下情形，特殊商品以页面展示为准：
              </Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="text-14">非表类及非美妆类商品：</Text>
              <Text className="text-14">
                （1）商品出现明显氧化、开胶、开裂、污渍、划痕、染色破损、磨损等质量问题；
              </Text>
              <Text className="text-14">（2）商品实物名称、款号、色号、尺码等与订单信息不符；</Text>
              <Text className="text-14">（3）商品与外盒(外包装)、配件不配套；</Text>
              <Text className="text-14">（4）商品缺少配件，包括但不限于鞋垫、盒盖、吊牌等;</Text>
              <Text className="text-14">（5）商品有明显使用痕迹；</Text>
              <Text className="text-14">（6）食品/酒水类商品保质期剩余不足2/3；</Text>
              <Text className="text-14">（7）商品明显疑似假冒伪劣商品；</Text>
              <Text className="text-14">（8）商品或其配件存在侵权情形。</Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="underline semibold text-14">
                因商品生产制造工艺的问题，如商品出现包括但不限于溢胶、自然褶皱、非完全对称、线头、折痕(可复原)、外包装轻微破损、轻微磨损划痕等情况，仅存在上述问题属于正常现象，平台查验后将视为查验通过正常发货。
              </Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="underline semibold text-14">表类商品：</Text>
              <Text className="text-14">
                （1）商品存在明显氧化、划痕、污渍、磕碰、磨损、缺零配件等质量问题；
              </Text>
              <Text className="text-14">
                （2）商品存在实物名称、品牌系列、外包装、型号、颜色等与订单信息不符的情形；
              </Text>
              <Text className="text-14">（3）商品存在与外盒(外包装)、配件不配套的情形；</Text>
              <Text className="text-14">
                （4）商品存在缺少配件的情形，配件不配套，包括但不限于表盒、说明书、吊牌等；
              </Text>
              <Text className="text-14">（5）商品存在外包装破损、严重折痕及撕裂等情形；</Text>
              <Text className="text-14">
                （6）商品存在功能调试异常、失灵、机械表走时不准、石英表没电、指针不联动等功能问题；
              </Text>
              <Text className="text-14">（7）商品存在明显使用过的痕迹； </Text>
              <Text className="text-14">（8）商品明显疑似假冒伪劣商品；</Text>
              <Text className="text-14">（9）商品明显疑似不符合商品原厂制造工艺及配置； </Text>
              <Text className="text-14"> （10）商品或其配件存在侵权情形。 </Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="underline semibold text-14">
                因商品原厂生产制造工艺的问题，如商品出现包括但不限于肉眼难见或不可见划痕、磕痕或污渍、表带自然弯曲、浇筑痕迹、外包装轻微破损、轻微磨损划痕等情况，仅存在上述问题属于正常现象，平台查验后将视为查验通过正常发货。
              </Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="text-14">美妆类商品：</Text>
              <Text className="text-14">（1）商品存在缺少外包装纸盒、配件、塑料等情形；</Text>
              <Text className="text-14">
                （2）商品存在剩余保质期不足一年的情形(特殊商品以页面展示为准)；
              </Text>
              <Text className="text-14">（3）商品存在污渍、划痕、破损等质量问题；</Text>
              <Text className="text-14">
                （4）商品存在实物名称、款号、色号等与订单信息不符的情形；
              </Text>
              <Text className="text-14"> （5）商品存在与外盒(外包装)、配件不配套的情形；</Text>
              <Text className="text-14"> （6）商品存在缺少配件(如眼霜挖勺)等情形； </Text>
              <Text className="text-14"> （7）商品存在有使用痕迹；</Text>
              <Text className="text-14"> （8）商品疑似假冒伪劣商品；</Text>
              <Text className="text-14"> （9）商品或其配件存在侵权情形。</Text>
            </View>
            <View className="flex flex-col w-full mt-12">
              <Text className="underline semibold text-14">
                为确保商品的品质，平台会对商品拆封鉴别，鉴别通过后的商品会重新包装发货。
              </Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">四、退换货</Text>
            <View className="w-full mt-12">
              <Text className="text-14">
                1、买家应知在包裹签收后，最迟7天后物鱼平台会自动确认订单已完成收货并结算订单款项给卖家。买家应在签收时仔细查验商品，如发现质量问题应予以拒收，拒收商品应保持鉴别证书、防伪扣完好并连同原箱拒收。如买家签收后发现质量问题的，应主动联系卖家沟通退货，沟通退货运费承担方和线下退款事宜，并确保防伪扣、调包扣、鉴别证书、原箱完好。如买家未及时联系卖家或因主张质量问题退回的商品不存在买家所述质量问题的或商品符合本规则所述正常质量情况的，视头买家无故拒收，买家应支付全部货款。
              </Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">五、免责声明</Text>
            <View className="flex flex-col w-full mt-12">
              <Text className="underline semibold text-14">
                1、物鱼抵制利用平台漏洞恶意刷单、套现等违规行为，一旦发现用户存在上述行为的，有权采取包括但不限于关闭交易订单、暂停部分或全部服务、封禁用户账号、或采取进一步法律措施。
              </Text>
              <View className="w-full">
                <Text className="text-14">
                  2、由于众所周知的互联网技术因素等客观原因，物鱼显示的信息可能存在一定的滞后性或差错，对此情形买家知悉并了解。
                </Text>
                <Text className="underline semibold text-14">
                  因此，由于排版错误或信息错误导致商品以不正确或明显不合理的价格或信息显示的，物鱼App有权取消该等不正确或明显不合理价格或信息的商品订单的权利。
                </Text>
              </View>
              <Text className="text-14">
                3、因物鱼仅就交易收取服务费用，并非商品销售主体，因此物鱼无法亦不支持开具商品销售发票。
              </Text>
            </View>
          </View>

          <View className="flex flex-col w-full mt-24 text-14">
            <Text className="font-semibold text-14">六、其他</Text>
            <View className="flex flex-col w-full mt-12">
              <Text className="text-14">
                1、本《协议》版权由杭州物鱼网络科技有限公司所有，杭州物鱼网络科技有限公司保留一切对本《协议》解释的权利。
              </Text>
              <Text className="text-14">
                2、买家如对规则存在疑问，可联系客服热线 0571-85805537 进行咨询。
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SFLayout>
  );
}
