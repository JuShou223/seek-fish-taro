import Checkbox from '@/components/base/Checkbox';
import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import SFKeyValue from '@/components/SFKeyValue';
import TransportTypeSelect from '@/pages/goods/create/components/TransportTypeSelect';
import { useGoodsStore } from '@/store';
import { useAccountStore } from '@/store/account';
import { IGlobalComponent } from '@/types/global';
import { navigateTo } from '@/utils/router';
import { Switch, View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import React, { useEffect, useMemo, useState } from 'react';
import { showInfo } from '@/utils/toast';

interface IProps {
  isEdit?: boolean;
}

const GoodsPublish: React.FC<IProps> = React.memo(({ isEdit = false }) => {
  const { goodsType } = useRouter<{ goodsType: string }>().params;

  const setGoodsState = useGoodsStore(state => state.setState);
  const goodsId = useGoodsStore(state => state.id);
  const supportWy = useGoodsStore(state => state.supportWy);
  const goodsState = useGoodsStore(state => state.state);
  const transportType = useGoodsStore(state => state.transportType);
  const freight = useGoodsStore(state => state.freight);
  const publishToWy = useGoodsStore(state => state.publishToWy);
  const publishToXy = useGoodsStore(state => state.publishToXy);
  const accountStore = useAccountStore();
  const goodsChannel = useGoodsStore(state => state.goodsChannel);
  const descriptionMismatch = useGoodsStore(state => state.descriptionMismatch);
  const twentyFourHoursDelivery = useGoodsStore(state => state.twentyFourHoursDelivery);

  const [showTransportType, setShowTransportType] = useState(false);

  const wyGoodsInfo = useGoodsStore(state => {
    const list = state.channelExtendList;
    if (list && list?.length > 0) {
      const wyInfo = list.find(item => item.channel === 0);
      return wyInfo;
    }
    return undefined;
  });

  useEffect(() => {
    accountStore.loadAccountInfo();
  }, []);

  const freightText = useMemo(() => {
    if (transportType === 0) {
      return '包邮（卖家承担运费）';
    }
    return '一口价: ¥ ' + freight;
  }, [transportType, freight]);

  // 上下架状态
  const handleGoodsStateChange = (checked: boolean) => {
    setGoodsState({
      state: checked ? 1 : 2,
    });
  };

  const handleTransportTypeConfirm = (type: number, _freight: number) => {
    setGoodsState({
      transportType: type,
      freight: _freight,
    });
  };

  const onWuyuSwitchChange = (checked: boolean) => {
    // 判断是否开通物鱼钱包
    if (checked) {
      accountStore.checkAccountAndDoAction(valid => {
        if (valid) {
          setGoodsState({ publishToWy: true });
        } else {
          setGoodsState({ publishToWy: true });
          setTimeout(() => {
            setGoodsState({ publishToWy: false });
          });
        }
      });
    } else {
      setGoodsState({ publishToWy: checked });
    }
  };

  const onXianyuSwitchChange = (checked: boolean) => {
    setGoodsState({ publishToXy: checked });
  };

  const showReadonly = isEdit && goodsChannel !== undefined;

  return (
    <View className="w-full px-8 flex flex-col box-border">
      <View className="flex flex-col w-full bg-white px-8 py-12 rounded-4 box-border mt-12">
        <SFKeyValue
          key="goods_pub_xy_1"
          title="验货宝服务"
          value={supportWy === 1 ? '支持' : '不支持'}
          onClick={() => {
            Taro.showActionSheet({
              itemList: ['支持', '不支持'],
              complete: (res: any) => {
                // 暂时这么用
                if (res.tapIndex === 0) {
                  showInfo('验货宝服务即将上线，敬请期待');
                }
                setGoodsState({
                  supportWy: 0,
                });
                // 原来的
                // setGoodsState({
                //   supportWy: res.tapIndex === 0 ? 1 : 0,
                // });
              },
            });
          }}
        />
        <SFKeyValue
          key="goods_pub_xy_2"
          title="发货方式"
          value={freightText}
          onClick={() => {
            setShowTransportType(true);
          }}
        />
        <SFKeyValue
          key="goods_pub_xy_3"
          title="描述不符包邮退"
          subTitle="承诺因描述不符导致的退货运费由卖家承担"
        >
          <View className="flex flex-row items-center">
            <Switch
              checked={!!descriptionMismatch}
              onChange={e => setGoodsState({ descriptionMismatch: e.detail.value ? 1 : 0 })}
            />
          </View>
        </SFKeyValue>
        <SFKeyValue key="goods_pub_xy_4" title="24小时发货" subTitle="承诺在买家付款后24小时内发货">
          <View className="flex flex-row items-center">
            <Switch
              checked={!!twentyFourHoursDelivery}
              onChange={e => setGoodsState({ twentyFourHoursDelivery: e.detail.value ? 1 : 0 })}
            />
          </View>
        </SFKeyValue>
      </View>

      <TransportTypeSelect
        show={showTransportType}
        onCancel={() => setShowTransportType(false)}
        onConfirm={handleTransportTypeConfirm}
      />
    </View>
  );
});

export default GoodsPublish;
