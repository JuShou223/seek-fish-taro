import Modal from '@/components/base/Modal';
import SFTextarea from '@/components/SFTextarea';
import { useGoodsStore } from '@/store';
import { isWeapp } from '@/utils/platform';
import { View } from '@tarojs/components';
import React, { useEffect, useState } from 'react';

const AddTextModal: React.FC<{}> = ({}) => {
  const showAddTextModal = useGoodsStore(state => state.showTextModal);
  const textModalValue = useGoodsStore(state => state.textModalValue);
  const textModalIndex = useGoodsStore(state => state.textModalIndex);
  const list = useGoodsStore(state => JSON.parse(state.goodsDetails || '[]') || []);

  useEffect(() => {
    if (showAddTextModal) {
      if (textModalValue) {
        setValue(textModalValue);
      }
    }
  }, [showAddTextModal]);

  const [value, setValue] = useState('');

  const onChange = (_value: string) => {
    useGoodsStore.setState({
      goodsDetails: _value,
    });
  };

  const onConfirm = (_value: string) => {
    if (textModalIndex === -1) {
      const newList = [...list, { type: 1, value: _value }];
      onChange(JSON.stringify(newList));
    } else {
      const newList = list.map((item, index) => {
        if (index === textModalIndex) {
          return { ...item, value: _value };
        }
        return item;
      });
      onChange(JSON.stringify(newList));
    }
    onClose();
  };

  const onClose = () => {
    useGoodsStore.setState({ showTextModal: false, textModalValue: '', textModalIndex: -1 });
    setValue('');
  };

  const _onConfirm = () => {
    onConfirm(value);
    setValue('');
  };

  if (isWeapp && !showAddTextModal) {
    return null;
  }

  return (
    <Modal
      title="添加文字"
      isOpened={showAddTextModal}
      onClose={onClose}
      onConfirm={_onConfirm}
      confirmText="保存"
    >
      <View className="w-full px-10 box-border">
        <SFTextarea
          value={value}
          textClassName="h-80 w-full text-14 text-2C2A2D font-medium"
          className="h-80 w-full bg-F3F5F7 rounded-4 px-6 py-3 box-border"
          onChange={setValue}
        />
      </View>
    </Modal>
  );
};

export default React.memo(AddTextModal);
