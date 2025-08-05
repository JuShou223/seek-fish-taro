/*
 * @Author: bruce
 * @Date: 2024-11-16 14:25:32
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/base/index.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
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
import Taro, { useRouter } from '@tarojs/taro';
import { emit } from '@/libs/eventBus';
import { navigateBack } from '@/utils/router';
import request from '@/utils/request';
import SvgIcon from '@/components/base/SvgIcon';
import type { IWuBaseItem, IWuYuServiceItem } from '../types/index';

export default function BaseService() {
  const [checkBoxList, setCheckBoxList] = useState<IWuYuServiceItem[]>([]);
  const [feeVal, setFeeVal] = useState('');
  const [show, setShow] = useState(false);
  const [list, setList] = useState<IWuBaseItem[]>([]);
  const [wuyuBaseInfo, setBaseInfo] = useState<IWuBaseItem | null>(null);

  const { feeVal: _feeVal, checkBoxVal: _checkBoxVal, id, warehouseName } = useRouter().params;

  const { containerHeight } = useScrollViewHook();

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
      let checkBoxLabel: string[] = [];
      let checkBoxVal: string[] = [];
      checkBoxList.forEach(checkBoxItem => {
        let { checked, message } = checkBoxItem;
        if (checked) {
          checkBoxLabel.push(message);
          checkBoxVal.push(message);
        }
      });
      emit('receive-base-service', { info: { checkBoxLabel, checkBoxVal, wuyuBaseInfo, feeVal } });
      navigateBack();
    };

    return <BottomButton btnText="确定" onConfirm={handleSaveClick} />;
  };

  const handleChange = (item, index) => {
    checkBoxList[index] = { ...item, checked: !item.checked };
    setCheckBoxList([...checkBoxList]);
  };

  const handleConfirmBase = (data: IWuBaseItem) => {
    console.log('handleConfirmBase', data);
    setBaseInfo(data);
  };

  const handleConfirmFee = () => {};

  const deleteWuyuBase = e => {
    e.stopPropagation?.();
    setBaseInfo({
      warehouseName: '',
      id: null,
    });
  };

  const handleOpenBase = () => {
    setShow(true);
  };

  const initInfo = () => {
    setFeeVal(_feeVal as string);
    setBaseInfo({ warehouseName, id } as any);
  };

  const onInit = () => {
    getWuyuService();
    getWuyuBase();
    if (id) {
      initInfo();
    }
  };

  // 获取物鱼服务项目
  const getWuyuService = async () => {
    const { res, err } = await request.get('trade-service//commissionOrder/wyBaseServiceTypeList');
    if (!err) {
      let serviceList = res?.map(item => {
        return {
          ...item,
          checked: (JSON.parse(_checkBoxVal as string) || [])?.includes(item.message),
        };
      });
      setCheckBoxList(serviceList);
    }
  };

  const getWuyuBase = async () => {
    const { res, err } = await request.post('trade-service/v1/wuyuHomeBaseInfo/page', {
      pageNo: 1,
      limit: 10,
      status: 'enable',
    });
    if (!err) {
      setList(res.records);
    }
  };

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = isIOS() ? bottomSafeArea() : 20;
    const popupHeight = px2pix(162 + 54 + 8, 1) + bottomHeight;
    return popupHeight;
  }, [show]);

  useEffect(() => {
    onInit();
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '物鱼基地服务项目', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-screen h-full px-12 pt-12 bg-EFEFEF">
        <View style={{ height: scrollViewHeight }}>
          <View className="box-border w-full px-8 py-12 bg-white rounded-2">
            <View className="w-full mb-12">
              <View className="w-full mb-4">
                <Text className="font-medium text-black text-14">物鱼基地服务项目</Text>
              </View>
              <View className="w-full">
                <Text className="text-6A6A6A text-10">
                  受托过程中若使用了物鱼基地的服务项目，并跟对方确认服务费金额，系统将根据金额结算给物鱼基地
                </Text>
              </View>
            </View>
            <View className="box-border flex flex-row items-center justify-between w-full py-10 border border-b-1px border-F3F5F7">
              <Text className="font-medium text-2C2A2D text-16">物鱼基地</Text>
              <View className="flex flex-row items-center justify-end" onClick={handleOpenBase}>
                <View className="mr-4">
                  <Text
                    className={classNames(
                      'text-14',
                      wuyuBaseInfo?.warehouseName ? 'text-2C2A2D' : 'text-BDBDBD',
                    )}
                  >
                    {wuyuBaseInfo?.warehouseName || '请选择'}
                  </Text>
                </View>
                {wuyuBaseInfo?.warehouseName && (
                  <View
                    className="flex flex-row items-center justify-center w-12 h-12 mx-4"
                    onClick={e => deleteWuyuBase(e)}
                  >
                    <SvgIcon
                      icon="svg_base_img-close"
                      iconClass="w-12 h-12 flex flex-row items-center justify-center mt-2"
                    />
                  </View>
                )}

                <SvgImage name="svg_right-arrow" className="h-12 mt-2 w-7" />
              </View>
            </View>
            <View className="box-border w-full pb-10 border border-b-1px border-F3F5F7">
              <View className="box-border py-10">
                <Text className="font-medium text-2C2A2D text-16">服务项目</Text>
              </View>
              <View className="box-border flex flex-row flex-wrap px-12">
                {checkBoxList.length > 0 &&
                  checkBoxList.map((item, index) => {
                    return (
                      <View className="flex flex-row items-center mb-8 w-99" key={item.code}>
                        <Checkbox
                          className="mr-7"
                          type="default"
                          initIsChecked={item.checked}
                          checked={item.checked}
                          onChange={() => handleChange(item, index)}
                        ></Checkbox>
                        <Text className="font-medium text-2C2A2D text-14">{item.message}</Text>
                      </View>
                    );
                  })}
              </View>
            </View>
            <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
              <View className="flex flex-row ">
                <Text className="font-medium text-2C2A2D text-16">服务费</Text>
              </View>
              {/* onConfirm事件首次无法传值 */}
              <View className="flex flex-row items-center justify-end">
                <View className="mr-4">
                  <Text className="font-semibold text-2C2A2D text-14">¥</Text>
                </View>
                <Input
                  value={feeVal}
                  type="digit"
                  placeholder="请输入"
                  className={classNames('text-14 text-2C2A2D text-right', {
                    'min-w-40': isRN,
                    'w-80': isWeapp,
                  })}
                  onInput={e => {
                    const value = e.detail.value;
                    const regex = /^\d*(\.\d{0,2})?$/;
                    if (!regex.test(value)) {
                      setFeeVal(value.slice(0, -1));
                    } else {
                      setFeeVal(value);
                    }

                    return value;
                  }}
                  onConfirm={handleConfirmFee}
                />
              </View>
            </View>
          </View>
        </View>
        {renderBottomBtn()}
      </View>
      <SFSelectPopup
        show={show}
        popupTitle=""
        list={list}
        transProps={{ code: 'id', label: 'warehouseName' }}
        floatLayoutHeight={floatLayoutHeight}
        scrollViewHeight={px2pix(162, 1)}
        onCancel={() => setShow(false)}
        onConfirm={handleConfirmBase}
      />
    </SFLayout>
  );
}
