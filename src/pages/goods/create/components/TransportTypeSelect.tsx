import Checkbox from '@/components/base/Checkbox';
import Divider from '@/components/base/Divider';
import FloatLayout from '@/components/base/FloatLayout';
import SFKeyValue from '@/components/SFKeyValue';
import { hoverWhite } from '@/style/tools';
import { isRN, isWeapp } from '@/utils/platform';
import { View, Text, Image, ScrollView, Input, Picker } from '@tarojs/components';
import classNames from 'classnames';
import React, { ReactNode, useEffect } from 'react';
import Modal from '@/components/base/Modal';
import { showError } from '@/utils/toast';
import { useGoodsStore } from '@/store';

interface IProps {
  show: boolean;
  onCancel: () => void;
  onConfirm: (type: number, freight: number) => void;
}
const PanelHeight = 560;

const TransportTypeSelect: React.FC<IProps> = ({ show, onCancel, onConfirm }) => {
  const [checkValue, setCheckValue] = React.useState(-1);
  const [freight, setFreight] = React.useState('');

  const transportType = useGoodsStore(state => state.transportType);
  const _freight = useGoodsStore(state => {
    if (state.freight === undefined || state.freight === null) {
      return '';
    }
    return String(state.freight);
  });

  useEffect(() => {
    if (transportType !== undefined) {
      setCheckValue(transportType);
    }
  }, [transportType]);

  useEffect(() => {
    if (_freight !== undefined) {
      setFreight(_freight);
    }
  }, [_freight]);

  const handleConfirm = () => {
    if (transportType === -1) {
      showError('请选择运费类型');
      return;
    }
    if (checkValue === 1) {
      if (freight === '') {
        showError('请输入运费');
        return;
      }
      if (Number.isNaN(Number(freight))) {
        // Handle invalid input, e.g., show an error message or return early
        showError('请输入正确的运费');
        return;
      }
    }

    onConfirm(checkValue, Number(freight));
  };

  return (
    <Modal
      title="运费"
      isOpened={show}
      onClose={onCancel}
      onConfirm={handleConfirm}
      confirmText="保存"
    >
      <View className="flex flex-col bg-white w-full h-170 px-12 pr-5 box-border">
        <SFKeyValue
          title="包邮（卖家承担运费）"
          onClick={() => {
            setCheckValue(0);
          }}
        >
          <View className="flex flex-row items-center h-48 px-10 box-border">
            <Checkbox checked={checkValue === 0} type="round" />
          </View>
        </SFKeyValue>
        <SFKeyValue
          title="一口价（买家支付）"
          onClick={() => {
            setCheckValue(1);
          }}
        >
          <View className="flex flex-row items-center h-48 px-10 box-border">
            <Checkbox checked={checkValue === 1} type="round" />
          </View>
        </SFKeyValue>
        {checkValue === 1 && (
          <SFKeyValue title="价格" required>
            <View className="flex flex-row items-center">
              <Text className="text-14 h-18 text-black font-semibold">¥</Text>
              <Input
                type="digit"
                placeholder="请输入"
                className={classNames('ml-4 text-14 h-18 text-2C2A2D text-right', {
                  'min-w-40': isRN,
                  'w-40': isWeapp,
                })}
                placeholderClass="text-14 text-6A6A6A"
                value={freight}
                onInput={e => setFreight(e.detail.value)}
              />
            </View>
          </SFKeyValue>
        )}
      </View>
    </Modal>
  );
};

export default React.memo(TransportTypeSelect);
