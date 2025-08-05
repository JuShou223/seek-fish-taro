import Checkbox from '@/components/base/Checkbox';
import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import SFKeyValue from '@/components/SFKeyValue';
import TransportTypeSelect from '@/pages/goods/create/components/TransportTypeSelect';
import { useGoodsStore } from '@/store';
import { useAccountStore } from '@/store/account';
import { IGlobalComponent } from '@/types/global';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { Switch, View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { openXianYu } from '@/pages/workspace/xianyu/constant';
import { TaroStorageSync } from '@/libs/taroStorage';
import React, { useEffect, useMemo, useState } from 'react';
import { showInfo } from '@/utils/toast';
import { useConsignmentStore } from '@/store/consignment';

interface IProps {
  isEdit?: boolean;
}

const GoodsPublish: React.FC<IProps> = React.memo(({ isEdit = false }) => {
  const { goodsType } = useRouter<{ goodsType: string }>().params;
  const goodsStore = useGoodsStore();
  const consignmentStore = useConsignmentStore();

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
  const channelExtendList = useGoodsStore(state => state.channelExtendList);
  const descriptionMismatch = useGoodsStore(state => state.descriptionMismatch);
  const twentyFourHoursDelivery = useGoodsStore(state => state.twentyFourHoursDelivery);

  const [showTransportType, setShowTransportType] = useState(false);

  const xianYuBind = TaroStorageSync.getItem('xianYuBind') === '1';

  const wyGoodsInfo = useGoodsStore(state => {
    const list = state.channelExtendList;
    if (list && list?.length > 0) {
      const wyInfo = list.find(item => item.channel === 0);
      return wyInfo;
    }
    return undefined;
  });

  const xyGoodsInfo = useGoodsStore(state => {
    const list = state.channelExtendList;
    if (list && list?.length > 0) {
      const xyInfo = list.find(item => item.channel === 1);
      return xyInfo;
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

  const showReadonly_wuyu = isEdit && !!channelExtendList?.find(item => item.channel === 0);
  const showReadonly_xianyu =
    isEdit && (channelExtendList?.find(item => item.channel === 1) as any)?.pushState === 1;

  return (
    <View className="w-full px-8 flex flex-col box-border">
      <View className="flex flex-col w-full bg-white px-8 py-12 rounded-4 box-border mt-12">
        <View className="flex flex-row items-center w-full">
          {/* <SFImage
            src="https://static.wuyushepin.com/static/img/1120-8n3C5f.png"
            className="w-48 h-48"
            cdnWidth={48}
          /> */}
          <SvgImage name="svg_workspace_wuyu" className="w-48 h-48" />
          <View className="text-16 text-2C2A2D font-medium ml-12 grow">
            {isEdit && goodsType === '2' ? '快速' : ''}发布到物鱼店铺
          </View>
          {showReadonly_wuyu ? (
            <SFButton
              type="black"
              size="small"
              width="none"
              className="w-80 h-32"
              plain
              onClick={() =>
                // navigateTo({ url: '/pages/goods/detail/index?id=' + wyGoodsInfo?.goodsId })
                {
                  navigateWithParams(
                    '/pages/goods/create/index',
                    { id: wyGoodsInfo?.goodsId },
                    { type: 'redirectTo' },
                  );
                  goodsStore.resetState();
                  consignmentStore.resetState();
                }
              }
            >
              查看商品
            </SFButton>
          ) : (
            <Switch checked={publishToWy} onChange={e => onWuyuSwitchChange(e.detail.value)} />
          )}
        </View>
        {publishToWy &&
          !showReadonly_wuyu && [
            <SFKeyValue
              className="mt-12"
              key="goods_pub_wy_1"
              title="物鱼宝服务"
              value={supportWy === 1 ? '支持' : '不支持'}
              onClick={() => {
                Taro.showActionSheet({
                  itemList: ['支持', '不支持'],
                  complete: (res: any) => {
                    setGoodsState({
                      supportWy: res.tapIndex === 0 ? 1 : 0,
                    });
                  },
                });
              }}
            />,
            <SFKeyValue title="商品状态" key="goods_pub_wy_2">
              <View className="flex flex-row items-center h-48">
                <Checkbox checked={goodsState === 1} onChange={handleGoodsStateChange} />
                <Text className="ml-4 text-14 text-2C2A2D font-medium">上架</Text>
              </View>
            </SFKeyValue>,
            <SFKeyValue
              key="goods_pub_wy_3"
              title="发货方式"
              value={freightText}
              onClick={() => {
                setShowTransportType(true);
              }}
            />,
          ]}
      </View>
      {openXianYu && xianYuBind && (
        <View className="flex flex-col w-full bg-white px-8 py-12 rounded-4 box-border mt-12">
          <View className="flex flex-row items-center w-full">
            {/* <SFImage
            src="https://static.wuyushepin.com/static/img/1120-8n3C5f.png"
            className="w-48 h-48"
            cdnWidth={48}
          /> */}
            <SvgImage name="svg_workspace_xianyu" className="w-48 h-48" />
            <View className="text-16 text-2C2A2D font-medium ml-12 grow">发布到闲鱼严选</View>
            {showReadonly_xianyu ? (
              <SFButton
                type="black"
                size="small"
                width="none"
                className="w-80 h-32"
                plain
                onClick={() => {
                  navigateWithParams(
                    '/pages/workspace/xianyu/detail/index',
                    { skuId: xyGoodsInfo?.goodsId },
                    { type: 'redirectTo' },
                  );
                  goodsStore.resetState();
                  consignmentStore.resetState();
                }}
              >
                查看商品
              </SFButton>
            ) : (
              <Switch checked={publishToXy} onChange={e => onXianyuSwitchChange(e.detail.value)} />
            )}
          </View>
          {publishToXy &&
            !showReadonly_xianyu && [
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
              />,
              <SFKeyValue
                key="goods_pub_xy_2"
                title="发货方式"
                value={freightText}
                onClick={() => {
                  setShowTransportType(true);
                }}
              />,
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
              </SFKeyValue>,
              <SFKeyValue
                key="goods_pub_xy_4"
                title="24小时发货"
                subTitle="承诺在买家付款后24小时内发货"
              >
                <View className="flex flex-row items-center">
                  <Switch
                    checked={!!twentyFourHoursDelivery}
                    onChange={e =>
                      setGoodsState({ twentyFourHoursDelivery: e.detail.value ? 1 : 0 })
                    }
                  />
                </View>
              </SFKeyValue>,
            ]}
        </View>
      )}

      <TransportTypeSelect
        show={showTransportType}
        onCancel={() => setShowTransportType(false)}
        onConfirm={handleTransportTypeConfirm}
      />
    </View>
  );
});

export default GoodsPublish;
