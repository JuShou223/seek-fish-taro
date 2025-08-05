/*
 * @Author: bruce
 * @Date: 2024-08-25 22:27:58
 * @FilePath: /seek-fish-taro/src/pages/user/settings/storeset/components/SpecModal.tsx
 * @Description:
 */
import React, { useEffect, useState } from 'react';
import Modal from '@/components/base/Modal';
import { View, Text, Image, Input } from '@tarojs/components';
import { showError } from '@/utils/toast';

const SpecModal: React.FC<{
  initValue: string;
  title: string;
  isOpened: boolean;
  hanldeModalClose: any;
  handleModalConfirm: any;
  required?: boolean;
}> = ({ title, hanldeModalClose, handleModalConfirm, initValue = '', isOpened, required }) => {
  const [value, setValue] = useState(initValue);
  const [placeholder, setPlaceHolder] = useState('');

  const onConfirm = () => {
    if (required && !value) {
      showError(title + '不能为空');
      return;
    }
    handleModalConfirm(value);
  };

  const onModalClose = () => {
    hanldeModalClose();
  };

  useEffect(() => {
    if (isOpened) {
      setPlaceHolder('请输入');
      setValue(initValue);
    } else {
      setPlaceHolder('');
    }
  }, [isOpened]);

  return (
    <Modal
      title={`设置${title}`}
      isOpened={isOpened}
      onClose={onModalClose}
      onConfirm={onConfirm}
      confirmText="保存"
    >
      <View className="flex flex-row items-center w-full py-28">
        <View className="mr-16 ml-27">
          <Text className="text-16 text-2C2A2D">{title}</Text>
        </View>
        <Input
          className="text-16 text-2C2A2D "
          placeholder={placeholder}
          type="text"
          confirmType="done"
          value={value}
          onInput={e => {
            const val = e.detail.value;
            setValue(val);
            return val;
          }}
          onConfirm={() => onConfirm}
        />
      </View>
    </Modal>
  );
};

export default React.memo(SpecModal);
