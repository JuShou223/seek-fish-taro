/*
 * @Author: bruce
 * @Date: 2024-11-16 14:25:32
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/success/index.tsx
 * @Description: 创建订单成功
 */
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import BottomButton from '@/pages/user/components/BottomButton';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text, Input } from '@tarojs/components';
import Checkbox from '@/components/base/Checkbox';
import { useEffect, useMemo, useState } from 'react';
import classNames from 'classnames';
import { isIOS, isRN, isWeapp } from '@/utils/platform';
import SFSelectPopup from '@/components/SFSelectPopup';
import Taro from '@tarojs/taro';
import { emit } from '@/libs/eventBus';
import { navigateBack, navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';
import request from '@/utils/request';

export default function BaseService() {
  const [checkBoxList, setCheckBoxList] = useState([
    { label: '鉴定', value: 0, checked: false },
    { label: '维修', value: 1, checked: false },
    { label: '保养', value: 2, checked: false },
    { label: '抛光', value: 3, checked: false },
    { label: '换配件', value: 4, checked: false },
  ]);
  const [feeVal, setFeeVal] = useState('');
  const [show, setShow] = useState(false);
  const [list, setList] = useState([]);

  const { containerHeight } = useScrollViewHook();
  const { params }: any = Taro.useRouter();

  const scrollViewHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 34;
    return containerHeight - bottomHeight - px2pix(54 + 12 + 20, 1);
  }, [containerHeight]);

  const renderBottomBtn = () => {
    const handleSaveClick = () => {
      let bol = checkBoxList.some(item => item.checked);
      if (!bol) {
        Taro.showToast({
          icon: 'none',
          title: '请选择服务项目',
        });
      }
      emit('receive-base-service', { info: { checkBoxList } });
      navigateBack();
    };

    return <BottomButton btnText="确定" onConfirm={handleSaveClick} />;
  };

  const handleChange = (item, index) => {
    checkBoxList[index] = { ...item, checked: !item.checked };
    setCheckBoxList([...checkBoxList]);
  };

  const handleConfirmBase = () => {};

  const handleConfirmFee = () => {};

  const handleOpenBase = () => {
    setShow(true);
  };

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = isIOS() ? bottomSafeArea() : 0;
    const popupHeight = px2pix(162 + 54 + 8, 1) + bottomHeight;
    return popupHeight;
  }, [show]);

  useEffect(() => {}, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '创建成功', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-full h-full px-12 pt-12 bg-EFEFEF">
        <View className="w-full pt-48 bg-white pb-35 rounded-4">
          <View className="flex flex-col items-center justify-center">
            <SvgImage name="svg_order_pay_pay-success" className="w-56 h-56"></SvgImage>
            <View className="flex flex-row items-center justify-center w-full mt-12">
              <Text className="font-medium text-2C2A2D text-16">订单创建成功！</Text>
            </View>
          </View>
          <View className="flex flex-row items-center justify-center w-full mt-76">
            <View
              className="box-border flex flex-row items-center justify-center mr-16 border border-black border-solid w-128 rounded-4 h-38"
              onClick={() => {
                navigateTo({ url: '/pages/order/entrusted/created/index' });
              }}
            >
              <Text className="font-medium text-2C2A2D text-16">继续添加</Text>
            </View>
            <View
              className="box-border flex flex-row items-center justify-center border border-solid border-2C2A2D w-128 rounded-4 h-38 bg-2C2A2D"
              onClick={() => {
                navigateTo({
                  url: `/pages/order/entrusted/detail/index?commissionOrderNo=${params.commissionOrderNo}`,
                });
              }}
            >
              <Text className="font-medium text-white text-16">查看订单</Text>
            </View>
          </View>
        </View>
      </View>
    </SFLayout>
  );
}
