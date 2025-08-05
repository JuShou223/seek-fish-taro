import React, { useEffect, useState } from 'react';
import { View, Text } from '@tarojs/components';
import Checkbox from '@/components/base/Checkbox';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import { showError } from '@/utils/toast';
import SvgImage from '@/components/base/SvgImage';
import { TaroStorageSync } from '@/libs/taroStorage';
import { navigateTo } from '@/utils/router';
import { useAccountStore } from '@/store/account';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';

// 商品项类型
interface GoodsItem {
  id: number;
  goodsName: string;
  images: { fileUrl: string }[];
  missingField?: string;
}

// LoginWeGo 组件的 props 类型
interface LoginWeGoProps {
  goodsList?: GoodsItem[];
}

const LoginWeGo: React.FC<LoginWeGoProps> = ({ goodsList = [] }) => {
  const [checkGoodsIds, setCheckGoodsIds] = useState<number[]>([]);
  const accountStore = useAccountStore();
  const { containerHeight } = useScrollViewHook({ bottomHeight: 50, topHeight: 150 });

  const checkBatchEdit = () => {
    TaroStorageSync.setItem('goodsMoveRunIds', checkGoodsIds);
    navigateTo({
      url: '/pages/user/goodsMoveBatchEdit/index',
    });
  };

  useEffect(() => {
    accountStore.loadAccountInfo();
  }, []);

  const checkImport = (type: 'wuyu' | 'library') => {
    if (checkGoodsIds.length === 0) return false;
    for (let item of goodsList.filter(gItem => checkGoodsIds.includes(gItem.id))) {
      if (item.missingField) {
        showError('所选数据有必填数据缺失，请补全后重试');
        return false;
      }
    }
    const toPage = () => {
      TaroStorageSync.setItem('goodsMoveRunIds', checkGoodsIds);
      navigateTo({
        url: `/pages/user/goodsMoveRun/index?type=${type}`,
      });
    };
    if (type === 'wuyu') {
      accountStore.checkAccountAndDoAction((valid: boolean) => {
        if (valid) {
          toPage();
        }
      });
    } else {
      toPage();
    }
  };

  const toEditGoods = (item: GoodsItem) => {
    navigateTo({
      url: `/pages/user/goodsMoveEdit/index?id=${item.id}`,
    });
  };

  const updateAllChecked = (val: boolean) => {
    if (val) {
      setCheckGoodsIds(goodsList.map(item => item.id));
    } else {
      setCheckGoodsIds([]);
    }
  };

  const updateCheckGoods = (val: boolean, item: GoodsItem) => {
    if (val) {
      setCheckGoodsIds([...checkGoodsIds, item.id]);
    } else {
      const _checkGoodsIds = [...checkGoodsIds];
      _checkGoodsIds.splice(_checkGoodsIds.indexOf(item.id), 1);
      setCheckGoodsIds(_checkGoodsIds);
    }
  };

  return (
    <View className="h-0 flex flex-col" style={{ flex: 1 }}>
      <View className="bg-F3F5F7 pb-4 px-6">
        <Text className="text-14 text-6A6A6A">
          只有必填信息完整的商品可以导入到商品库或物鱼店铺。
        </Text>
      </View>
      <View
        className="relative flex flex-col w-full px-10 pt-10 pb-20 box-border h-0"
        style={{ flex: 1 }}
      >
        <View className="mb-10 flex flex-col h-0" style={{ flex: 1 }}>
          <View className="p-10 flex flex-row gap-10 items-center bg-F3F5F7">
            <View>
              <Checkbox
                checked={checkGoodsIds.length > 0 && checkGoodsIds.length === goodsList.length}
                onChange={(val: boolean) => updateAllChecked(val)}
              ></Checkbox>
            </View>
            <View className="w-180">
              <Text className="text-14 text-6A6A6A">商品信息</Text>
            </View>
            <View>
              <Text className="text-14 text-6A6A6A">必填信息缺失</Text>
            </View>
          </View>
          <View style="flex: 1; border: 1px solid #eee; border-top: 0;">
            <KeyboardAwareScrollView
              scrollY
              className="box-border"
              style={{ height: containerHeight }}
              showScrollbar={false}
              // @ts-ignore
              showsVerticalScrollIndicator={false}
            >
              {goodsList.map((item, index) => (
                <View
                  key={index}
                  className="p-10 pl-0 flex flex-row gap-10"
                  style="border-bottom: 1px solid #eee"
                >
                  <View
                    className="pl-10 flex flex-row items-center"
                    onClick={() => updateCheckGoods(!checkGoodsIds.includes(item.id), item)}
                  >
                    <Checkbox
                      checked={checkGoodsIds.includes(item.id)}
                      className="pointer-events-none"
                    ></Checkbox>
                  </View>
                  <View
                    className="w-180 min-w-180 max-w-180 flex flex-row items-center gap-10"
                    onClick={() => toEditGoods(item)}
                  >
                    <View>
                      {item?.images?.length > 0 && item.images[0]?.fileUrl && (
                        <SFImage
                          className="w-50"
                          src={item.images[0]?.fileUrl}
                          mode="widthFix"
                          cdnWidth={100}
                        />
                      )}
                    </View>
                    <View className="max-w-120" onClick={() => toEditGoods(item)}>
                      <Text
                        numberOfLines={2}
                        className="w-full break-all text-14 text-6A6A6A text-line-2"
                      >
                        {item.goodsName}
                      </Text>
                    </View>
                  </View>
                  <View
                    className="flex flex-row items-center w-120 min-w-120 max-w-120"
                    onClick={() => toEditGoods(item)}
                  >
                    {item.missingField ? (
                      <Text className="text-14 text-red">{item.missingField}</Text>
                    ) : (
                      <SvgImage name="svg_bind_success" className="w-24 h-24" />
                    )}
                  </View>
                </View>
              ))}
              {goodsList.length === 0 && (
                <View className="text-center mt-30">
                  <Text className="text-D7D7D7">暂无数据</Text>
                </View>
              )}
            </KeyboardAwareScrollView>
          </View>
        </View>
        <View className="flex flex-row h-50">
          <SFButton
            type="black"
            style={{ fontSize: 13, width: '32%', marginRight: '2%' }}
            disabled={checkGoodsIds.length === 0}
            onClick={() => checkBatchEdit()}
          >
            批量编辑
          </SFButton>
          <SFButton
            type="black"
            style={{ fontSize: 13, width: '32%', marginRight: '2%' }}
            disabled={checkGoodsIds.length === 0}
            onClick={() => checkImport('wuyu')}
          >
            导入到物鱼店铺
          </SFButton>
          <SFButton
            type="black"
            style={{ fontSize: 13, width: '32%' }}
            disabled={checkGoodsIds.length === 0}
            onClick={() => checkImport('library')}
          >
            导入到商品库
          </SFButton>
        </View>
      </View>
    </View>
  );
};

export default React.memo(LoginWeGo);
