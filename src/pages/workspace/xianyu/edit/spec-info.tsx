import Taro, { useRouter } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image, ScrollView, Input } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFButton from '@/components/SFButton';
import Divider from '@/components/base/Divider';
import { useGoodsStore } from '@/store';
import { ISkuDto } from '@/store/goods';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import EntrustedDetailSpec from './components/EntrustedDetailSpec';

const initSkuSpecList = (specPoolList: string[][]) => {
  if (specPoolList.length === 0) {
    return [];
  }
  if (specPoolList.length === 1) {
    return specPoolList[0];
  }
  if (specPoolList.some(item => !item || !item?.length)) {
    return [];
  }

  return specPoolList.reduce((acc, curr) => {
    return acc?.flatMap(a => curr?.map(b => `${a}/${b}`));
  });
};

export default function GoodsSpec() {
  const { containerHeight } = useScrollViewHook({ bottomHeight: 84 });
  const setGoodsState = useGoodsStore(state => state.setState);
  const specName = useGoodsStore(state => state.specName);
  const specPoolList = useGoodsStore(state => state.specPoolList);

  const [currentSpecName, setCurrentSpecName] = useState('');
  const [currentSpecIndex, setCurrentSpecIndex] = useState(-1);

  useEffect(() => {
    useGoodsStore.setState(state => {
      const specList = initSkuSpecList(specPoolList);

      const skuMap: Record<string, ISkuDto> = {};
      state.skuList.forEach(sku => {
        skuMap[sku.spec!] = sku;
      });
      const _skuList = specList.map(key => {
        return {
          skuImage: 0,
          pubPrice: '',
          marketPrice: '',
          inventoryCount: '',
          skuCode: '',
          spec: key,
          ...(skuMap[key] || {}),
        };
      });

      return {
        skuList: _skuList,
      };
    });
  }, [specPoolList]);

  const renderBottomBar = () => {
    return (
      <View className="absolute bottom-0 left-0 right-0 w-full h-84 bg-FAFAFA z-10">
        <Divider style={{ backgroundColor: '#BDC5CD' }} />
        <View className="px-16 pt-15 box-border">
          <SFButton
            type="black"
            onClick={() => {
              Taro.navigateBack();
            }}
          >
            确定
          </SFButton>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      bgClass="bg-F3F5F7"
      showNavigation
      navigationOptions={{
        title: '规格信息',
        leftIcon: 'back',
        showLeftIcon: true,
        className: 'bg-white',
      }}
    >
      <KeyboardAwareScrollView className="" scrollY style={{ height: containerHeight }}>
        {specName.length > 0 && <EntrustedDetailSpec />}
      </KeyboardAwareScrollView>
      {renderBottomBar()}
    </SFLayout>
  );
}
