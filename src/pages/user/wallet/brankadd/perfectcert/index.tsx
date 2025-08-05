import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SFButton from '@/components/SFButton';
import SFDatePicker from '@/components/SFDatePicker';
import SFImage from '@/components/SFImage';
import SFKeyCheckbox from '@/components/SFKeyCheckbox';
import SFKeyInput from '@/components/SFKeyInput';
import SFKeyValue from '@/components/SFKeyValue';
import SFLayout from '@/layouts';
import BankCardWarningPopup from '@/pages/user/components/BankCardWarning';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useCreateWalletStore } from '@/store';
import { IOpenUserAccountReq } from '@/store/createwallet';
import { isIOS } from '@/utils/platform';
import { navigateBack, navigateTo } from '@/utils/router';
import { bottomSafeArea } from '@/utils/screen';
import { Text, View } from '@tarojs/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IBankInfo, useBankInfoStore } from '@/store/bank';
import SvgImage from '@/components/base/SvgImage';
import InputItem from '@/pages/user/components/InputItem';
import CheckboxItem from '@/pages/user/components/CheckboxItem';
import SelectItem from '@/pages/user/components/SelectItem';
import Taro from '@tarojs/taro';
import { checkImagePermissionAndroid, chooseImageAndUpload, formatDateNum } from '@/utils/tools';
import { showError } from '@/utils/toast';
import { openSettings } from 'react-native-permissions';
import { uploadFile } from '@/utils/upload';
import { hoverOpacity } from '@/style/tools';

export default function PerfectLicense() {
  const bankInfo = useBankInfoStore(); // Info全局对象
  const bottomHeight = isIOS() ? bottomSafeArea() : 0;
  const { containerHeight } = useScrollViewHook({ topHeight: 0, bottomHeight });
  const dateShowType = useRef<'certEndDate' | 'certBeginDate'>('certBeginDate');
  const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  const initVal = useRef<IBankInfo | null>(null);

  const handleValChange = useCallback(
    (value: string | number | boolean, key: keyof IBankInfo) => {
      console.log('handleValChange', value, key);
      let _val = value;
      if (key === 'certValidityType') _val = Number(value);
      bankInfo.setValue(key, _val);
      //   setWarningPopupShow(false);
    },
    [bankInfo.info],
  );

  const hasUpload = useRef(false);
  let hasConfirm = useRef(false);
  const handleSubmit = () => {
    hasConfirm.current = true;
    navigateBack();
  };

  const handleClickStoreLogo = async (key: 'certFrontImage' | 'certBackImage') => {
    try {
      const list = await chooseImageAndUpload();
      handleValChange(list[0].url, key);
      hasUpload.current = true;
    } catch (e) {
      showError(e?.msg || '上传失败');
    }
  };
  useEffect(() => {
    if (bankInfo.info.certFrontImage && hasUpload.current) {
      navigateTo({
        url: '/pages/user/wallet/brankadd/ocr/index?type=certFront',
      });
    }
  }, [bankInfo.info.certFrontImage]);
  useEffect(() => {
    if (bankInfo.info.certBackImage && hasUpload.current) {
      navigateTo({
        url: '/pages/user/wallet/brankadd/ocr/index?type=certBack',
      });
    }
  }, [bankInfo.info.certBackImage]);

  const previewImage = (url: string) => {
    Taro.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  };

  Taro.useLoad(() => {
    initVal.current = JSON.parse(JSON.stringify(bankInfo.info));
  });

  Taro.useUnload(() => {
    console.log('unload', hasConfirm.current, initVal.current);

    if (!hasConfirm.current) {
      handleValChange(initVal.current?.certNo || '', 'certNo');
      handleValChange(initVal.current?.certValidityType || 0, 'certValidityType');
      handleValChange(initVal.current?.certBeginDate || '', 'certBeginDate');
      handleValChange(initVal.current?.certEndDate || '', 'certEndDate');
    }
  });

  const renderUploadCard = () => {
    return (
      <View className="w-full px-8 py-18 box-border">
        <View className="w-full bg-white rounded-4 p-11 pb-20 box-border flex flex-col items-center">
          <View className="w-full h-26 flex items-center">
            <Text className="text-16 text-1D2129 font-semibold">证件图片快速识别</Text>
          </View>
          <View className="w-full mt-6">
            <Text className="text-12 text-6A6A6A">
              请上传有效证件照片，确保证件内容文字清晰可见，证件本身无残缺。
            </Text>
          </View>
          <View className="w-335 h-138 mt-10 flex flex-row justify-between">
            <View onClick={() => handleClickStoreLogo('certFrontImage')}>
              {!bankInfo.info.certFrontImage && (
                <View className="w-160 h-120 rounded-8 bg-F3F5F7 flex flex-col items-center">
                  <SFImage
                    className="w-86 h-60 mt-28"
                    src="https://static.wuyushepin.com/static/img/0103-CZ27Hk.png"
                    cdnWidth={86}
                  />
                </View>
              )}
              {bankInfo.info.certFrontImage && (
                <View
                  className="w-160 h-120 relative"
                  onClick={() => previewImage(bankInfo.info.certFrontImage as string)}
                >
                  <SFImage
                    className="w-full h-full"
                    mode="aspectFit"
                    src={bankInfo.info.certFrontImage}
                  />
                  <View
                    {...hoverOpacity}
                    className="absolute top-0 right-0 w-16 h-16"
                    onClick={() => handleValChange('', 'certFrontImage')}
                  >
                    <SvgImage name="svg_delete_Image" className="w-16 h-16" />
                  </View>
                </View>
              )}
              <View className="text-center mt-2">
                <Text className="text-12 text-6A6A6A">身份证人像面</Text>
              </View>
            </View>
            <View onClick={() => handleClickStoreLogo('certBackImage')}>
              {!bankInfo.info.certBackImage && (
                <View className="w-160 h-120 rounded-8 bg-F3F5F7 flex flex-col items-center">
                  <SFImage
                    className="w-86 h-60 mt-28"
                    src="https://static.wuyushepin.com/static/img/0103-BsYkAR.png"
                    cdnWidth={86}
                  />
                </View>
              )}
              {bankInfo.info.certBackImage && (
                <View
                  className="w-160 h-120 relative"
                  onClick={() => previewImage(bankInfo.info.certBackImage as string)}
                >
                  <SFImage
                    className="w-full h-full"
                    mode="aspectFit"
                    src={bankInfo.info.certBackImage}
                  />
                  <View
                    {...hoverOpacity}
                    className="absolute top-0 right-0 w-16 h-16"
                    onClick={() => handleValChange('', 'certBackImage')}
                  >
                    <SvgImage name="svg_delete_Image" className="w-16 h-16 " />
                  </View>
                </View>
              )}
              <View className="text-center mt-4">
                <Text className="text-12 text-6A6A6A">身份证国徽面</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderForm = () => {
    return (
      <View className="box-border flex flex-col mx-8 px-8 pb-12 bg-white w-359">
        <View className="text-16 font-semibold pt-4 mb-4">基本信息</View>
        <SFKeyInput
          title="证件号码"
          value={bankInfo.info.certNo}
          onInput={val => handleValChange(val, 'certNo')}
        />
        <SFKeyCheckbox
          title="证件有效期"
          checkedString="长期有效"
          valueKey="certValidityType"
          trueValue="1"
          falseValue="0"
          checked={bankInfo.info.certValidityType === 1}
          onChange={val => handleValChange(val === '1', 'certValidityType')}
        />
        <SFKeyValue
          title="开始时间"
          onClick={() => {
            dateShowType.current = 'certBeginDate';
            setDatePopupShow(true);
          }}
          value={formatDateNum(bankInfo.info.certBeginDate as string)}
        />
        {!bankInfo.info.certValidityType && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'certEndDate';
              setDatePopupShow(true);
            }}
            value={formatDateNum(bankInfo.info.certEndDate as string)}
          />
        )}
      </View>
    );
  };

  const buttonDisabled = useMemo(() => {
    const { certNo, certValidityType, certBeginDate, certEndDate } = bankInfo.info;
    const longValid = !certNo || !certBeginDate;
    return certValidityType === 0 ? longValid || !certEndDate : longValid;
  }, [bankInfo.info]);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '身份认证',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-F9F9F9"
    >
      <KeyboardAwareScrollView scrollY style={{ height: containerHeight }}>
        {renderUploadCard()}
        {renderForm()}
      </KeyboardAwareScrollView>
      <View className="box-border w-full px-16 pt-10 pb-16 h-77">
        <SFButton
          type="black"
          size="large"
          disabled={buttonDisabled}
          // className={classNames({ 'bg-D7D7D7! text-white': buttonDisabled })}
          // style={buttonDisabled ? { backgroundColor: '#D7D7D7', color: '#fff' } : undefined}
          onClick={handleSubmit}
        >
          提交
        </SFButton>
      </View>
      <SFDatePicker
        show={datePopupShow}
        onConfirm={({ value }) => handleValChange(value, dateShowType.current)}
        onCancel={() => setDatePopupShow(false)}
        value={[]}
      />
    </SFLayout>
  );
}
