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
import { isIOS } from '@/utils/platform';
import { navigateBack, navigateTo } from '@/utils/router';
import { bottomSafeArea, pix2px } from '@/utils/screen';
import { Text, View } from '@tarojs/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IBankInfo, useBankInfoStore } from '@/store/bank';
import SvgImage from '@/components/base/SvgImage';
import Taro, { useRouter } from '@tarojs/taro';
import { checkImagePermissionAndroid, chooseImageAndUpload } from '@/utils/tools';
import { showError } from '@/utils/toast';
import { openSettings } from 'react-native-permissions';
import { uploadFile } from '@/utils/upload';
import { useValidHook } from '@/hooks/useValidHook';
import { SettingsTypeEnum } from '@/pages/user/types';
import { hoverOpacity } from '@/style/tools';

export default function PerfectLicense() {
  const bankInfo = useBankInfoStore(); // Info全局对象
  const bottomHeight = isIOS() ? bottomSafeArea() : 0;
  const bottomMargin = pix2px(isIOS() ? bottomSafeArea() : 0) + 'px';
  const params = useRouter().params;
  const { containerHeight } = useScrollViewHook({ topHeight: 0, bottomHeight });

  const isPaySettingsPage = useMemo(() => {
    return Number(params.settingPageType) === SettingsTypeEnum.PAY_MENT;
  }, [params]);

  const handleValChange = useCallback(
    (value: string | number, key: keyof IBankInfo) => {
      console.log('handleValChange', value, key);
      let _val = value;
      //   if (key === 'registerType') _val = value === '个人用户' ? 1 : 0;
      bankInfo.setValue(key, _val);
      //   setWarningPopupShow(false);
    },
    [bankInfo.info],
  );

  const [warningPopupShow, setWarningPopupShow] = useState<boolean>(false);
  const showWarning = () => {
    setWarningPopupShow(true);
  };

  let initVal = useRef<IBankInfo | null>(null);
  const hasUpload = useRef(false);
  const hasConfirm = useRef(false);
  const { validateBankCardNumber } = useValidHook();
  const handleSubmit = () => {
    if (!validateBankCardNumber(bankInfo.info.cardNo) && bankInfo.info.cardType) {
      Taro.showToast({
        title: '卡号不正确',
        icon: 'none',
      });
      return;
    }
    hasConfirm.current = true;
    navigateBack();
  };

  const handleClickBankLogo = async () => {
    if (bankInfo.info.bankCardImage) return;
    try {
      const list = await chooseImageAndUpload();
      handleValChange(list[0].url, 'bankCardImage');
      hasUpload.current = true;
    } catch (e) {
      showError(e?.msg || '上传失败');
    }
  };
  useEffect(() => {
    if (bankInfo.info.bankCardImage && hasUpload.current) {
      navigateTo({
        url: '/pages/user/wallet/brankadd/ocr/index?type=bank',
      });
    }
  }, [bankInfo.info.bankCardImage]);
  const previewImage = (url: string) => {
    Taro.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  };

  Taro.useLoad(() => {
    initVal.current = JSON.parse(JSON.stringify(bankInfo.info));
    console.log('🚀 ~ Taro.useLoad ~ initVal:', initVal.current);

    // todo 如果已经有营业执照需要识别
  });

  Taro.useUnload(() => {
    console.log('unload', hasConfirm.current, initVal.current);
    if (!hasConfirm.current) {
      handleValChange(initVal.current?.bankCardImage || '', 'bankCardImage');
      handleValChange(initVal.current?.cardNo || '', 'cardNo');
    }
  });

  const renderUploadCard = () => {
    return (
      <View className="w-full px-8 py-18 box-border">
        <View className="w-full bg-white rounded-4 p-11 pb-20 box-border flex flex-col items-center">
          <View className="w-full h-26 flex flex-row items-center" onClick={showWarning}>
            <Text className="text-16 text-1D2129 font-semibold">银行卡认证</Text>
            <SvgImage name="svg_warning_card" className="w-14 h-14 ml-8 text-1D2129" />
          </View>
          <View className="w-full mt-6">
            <Text className="text-12 text-6A6A6A">
              请上传有效银行卡，确保银行卡内容文字清晰可见，本身无残缺。
            </Text>
          </View>
          <View
            className="w-305 h-168 mt-17 bg-F3F5F7 rounded-8 flex flex-col items-center"
            onClick={handleClickBankLogo}
          >
            {bankInfo.info.bankCardImage ? (
              <View
                className="w-full h-full relative"
                onClick={() => previewImage(bankInfo.info.bankCardImage as string)}
              >
                <SFImage
                  key="preview_bank"
                  className="w-full h-full"
                  mode="aspectFit"
                  src={bankInfo.info.bankCardImage as string}
                />
                <View
                  {...hoverOpacity}
                  className="w-16 h-16 absolute top-0 right-0"
                  onClick={() => handleValChange('', 'bankCardImage')}
                >
                  <SvgImage name="svg_delete_Image" className="w-16 h-16" />
                </View>
              </View>
            ) : (
              <View className="w-full flex flex-col items-center justify-start">
                <SFImage
                  key="placeholder_bank"
                  className="w-139 h-98 mt-26"
                  src="https://static.wuyushepin.com/static/img/0103-8j9syU.png"
                />
                <View className="w-full flex flex-row items-center justify-center text-center mt-11">
                  <Text className="text-12 text-6A6A6A">
                    请上传带有银行卡号的图片，快速图片识别信息
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderForm = () => {
    return (
      <View className="box-border flex flex-col mx-8 px-8 pb-12 bg-white w-359">
        <View className="pt-4 mb-4">
          <Text className="text-16 font-semibold">基本信息</Text>
        </View>
        <SFKeyInput
          title="银行卡号"
          type="number"
          value={bankInfo.info.cardNo}
          onInput={val => handleValChange(val, 'cardNo')}
        />
      </View>
    );
  };

  const buttonDisabled = useMemo(() => {
    const validKey = ['cardNo'];
    return !validKey.every(key => bankInfo.info[key]);
  }, [bankInfo.info]);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '银行卡',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-F9F9F9"
    >
      <KeyboardAwareScrollView scrollY style={{ flex: 1 }}>
        {renderUploadCard()}
        {renderForm()}
      </KeyboardAwareScrollView>
      <View
        className="box-border w-full px-16 pt-10 pb-16 h-77"
        style={{ marginBottom: bottomMargin }}
      >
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
      <BankCardWarningPopup
        show={warningPopupShow}
        onClose={() => setWarningPopupShow(false)}
        isPaySettingsPage={isPaySettingsPage}
      />
    </SFLayout>
  );
}
