import Taro, { useUnload } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image, ScrollView, Input } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFButton from '@/components/SFButton';
import Modal from '@/components/base/Modal';
import Divider from '@/components/base/Divider';
import { useGoodsStore } from '@/store';
import { ISkuDto } from '@/store/goods';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';

import SpecRow from './components/SpecRow';
import DetailSpec from './components/DetailSpec';

type OpenModalType = 'spec' | 'detail';

const SpecModal: React.FC<{
  initValue: string;
  showModal: boolean;
  openModal: OpenModalType;
  onModalClose: () => void;
  handleModalConfirm: (value: string) => void;
}> = ({ showModal = false, openModal, onModalClose, handleModalConfirm, initValue = '' }) => {
  const [value, setValue] = useState(initValue);
  const _initValue = useRef(initValue);
  useEffect(() => {
    if (_initValue.current !== initValue) {
      _initValue.current = initValue;
      setValue(initValue);
    }
  }, [initValue]);

  const onConfirm = () => {
    handleModalConfirm(value);
    setValue('');
  };

  return (
    <Modal
      title={'添加规格' + (openModal === 'spec' ? '' : '选项')}
      isOpened={showModal}
      onClose={onModalClose}
      onConfirm={onConfirm}
      confirmText="保存"
    >
      <View className="w-full py-28 flex flex-row items-center">
        <Text className="text-16 text-2C2A2D ml-27 mr-16">
          规格{openModal === 'spec' ? '名称' : '选项'}
        </Text>
        <Input
          className="text-2C2A2D"
          style={{ fontSize: 16 }}
          placeholder={'请输入规格' + (openModal === 'spec' ? '名称' : '选项')}
          value={value}
          onInput={e => {
            setValue(e.detail.value);
            return e.detail.value;
          }}
        />
      </View>
    </Modal>
  );
};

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
  const { containerHeight } = useScrollViewHook();
  const setGoodsState = useGoodsStore(state => state.setState);
  const [openModal, setOpenModal] = useState<OpenModalType>('spec');
  const [showModal, setShowModal] = useState(false);
  const specName = useGoodsStore(state => state.specName);
  const specPoolList = useGoodsStore(state => state.specPoolList);

  const [currentSpecName, setCurrentSpecName] = useState('');
  const [currentSpecIndex, setCurrentSpecIndex] = useState(-1);

  useEffect(() => {
    // if (openModal === 'none') {
    //   setCurrentSpecName('');
    // }
    if (!showModal) {
      // 延时清理 防止闪烁
      setTimeout(() => {
        setCurrentSpecName('');
      }, 300);
    }
  }, [showModal]);

  useUnload(() => {
    if (showModal) {
      setShowModal(false);
    }
  });

  useEffect(() => {
    useGoodsStore.setState(state => {
      const specList = initSkuSpecList(specPoolList);

      const skuMap: Record<string, ISkuDto> = {};
      state.skuList.forEach(sku => {
        skuMap[sku.spec!] = sku;
      });
      const _skuList = specList.map(key => {
        return {
          costPrice: '',
          skuImage: 0,
          pubPrice: '',
          marketPrice: '',
          inventoryCount: '',
          goodsConsignmentPrice: '',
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

  const onModalClose = useCallback(() => {
    setShowModal(false);
  }, []);

  const handleModalConfirm = useCallback(
    (spec: string) => {
      if (openModal === 'spec') {
        if (currentSpecName) {
          // 编辑
          // 找到index
          const index = specName.findIndex(item => item === currentSpecName);
          if (index > -1) {
            // 找到了 替换
            specName[index] = spec;
            setGoodsState({
              specName,
            });
          }
        } else {
          // 添加
          setGoodsState({
            specName: [...specName, spec],
          });
        }
      } else if (openModal === 'detail') {
        // 添加具体规格
        useGoodsStore.setState(state => {
          const list = state.specPoolList;
          if (!list[currentSpecIndex]) {
            list[currentSpecIndex] = [];
          }
          list[currentSpecIndex].push(spec);

          return {
            specPoolList: [...list],
          };
        });
      }
    },
    [specName, currentSpecName, openModal, currentSpecIndex],
  );

  const handleEditSpecClick = useCallback(spec => {
    setCurrentSpecName(spec);
    setShowModal(true);
    setOpenModal('spec');
  }, []);

  const handleShowModal = useCallback(() => {
    setCurrentSpecName('');
    setShowModal(true);
    setOpenModal('spec');
  }, []);

  // 添加具体规格
  const handleAddSpecDetail = (index: number) => {
    setCurrentSpecIndex(index);
    setShowModal(true);
    setOpenModal('detail');
  };

  const renderSpecList = () => {
    return specName.map((spec, index) => (
      <SpecRow
        key={index}
        spec={spec}
        index={index}
        onAddSpecDetailClick={handleAddSpecDetail}
        onEditSpecClick={handleEditSpecClick}
      />
    ));
  };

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
        title: '商品规格',
        leftIcon: 'back',
        showLeftIcon: true,
        className: 'bg-white',
      }}
    >
      <View className="w-full bg-white h-70 mt-1 px-16 pt-16 shrink-0 box-border">
        <Text className="text-14 text-00000080">
          当商品具有不同颜色和尺寸时，可以请添加规格，最多支持2个款式
        </Text>
      </View>
      <KeyboardAwareScrollView
        className=""
        scrollY
        style={{ height: containerHeight - 70 - 84 }}
        // @ts-ignore
        extraScrollHeight={150}
      >
        {renderSpecList()}

        {specName.length < 2 && (
          <View className="w-full px-16 pt-16 box-border">
            <SFButton plain type="black" onClick={handleShowModal}>
              添加规格
            </SFButton>
          </View>
        )}

        {specName.length > 0 && <DetailSpec />}
      </KeyboardAwareScrollView>
      {renderBottomBar()}

      <SpecModal
        showModal={showModal}
        initValue={currentSpecName}
        openModal={openModal}
        onModalClose={onModalClose}
        handleModalConfirm={handleModalConfirm}
      />
    </SFLayout>
  );
}
