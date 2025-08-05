import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SFButton from '@/components/SFButton';
import SFDatePicker from '@/components/SFDatePicker';
import SFImage from '@/components/SFImage';
import SFKeyCheckbox from '@/components/SFKeyCheckbox';
import SFKeyInput from '@/components/SFKeyInput';
import SFKeyValue from '@/components/SFKeyValue';
import SFLayout from '@/layouts';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useCreateWalletStore } from '@/store';
import { IOpenUserAccountReq } from '@/store/createwallet';
import { isIOS } from '@/utils/platform';
import { navigateBack, navigateTo } from '@/utils/router';
import { bottomSafeArea, pix2px } from '@/utils/screen';
import { Text, View } from '@tarojs/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { checkImagePermissionAndroid, chooseImageAndUpload, formatDateNum } from '@/utils/tools';
import { showError } from '@/utils/toast';
import { openSettings } from 'react-native-permissions';
import { uploadFile } from '@/utils/upload';
import SvgImage from '@/components/base/SvgImage';
import { hoverOpacity } from '@/style/tools';

export default function PerfectLicense() {
  const createWalletStore = useCreateWalletStore(); // Info全局对象
  const bottomHeight = isIOS() ? bottomSafeArea() : 0;
  const bottomMargin = pix2px(isIOS() ? bottomSafeArea() : 0) + 'px';
  const { containerHeight } = useScrollViewHook({ topHeight: 0, bottomHeight });
  const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  const dateShowType = useRef<'certEndDate' | 'certBeginDate'>('certBeginDate');
  let initVal = useRef<IOpenUserAccountReq | null>(null);

  const handleValChange = useCallback(
    (value: string | number, key: keyof IOpenUserAccountReq) => {
      console.log('handleValChange', value, key);
      let _val = value;
      //   if (key === 'registerType') _val = value === '个人用户' ? 1 : 0;
      createWalletStore.setValue(key, _val);
      //   setOptionPopupShow(false);
    },
    [createWalletStore.info],
  );

  const hasUpload = useRef(false);
  useEffect(() => {
    if (createWalletStore.info.certFrontImage && hasUpload.current) {
      navigateTo({
        url: '/pages/user/applyseller/ocr/index?type=certFront',
      });
    }
  }, [createWalletStore.info.certFrontImage]);
  useEffect(() => {
    if (createWalletStore.info.certBackImage && hasUpload.current) {
      navigateTo({
        url: '/pages/user/applyseller/ocr/index?type=certBack',
      });
    }
  }, [createWalletStore.info.certBackImage]);

  const handleClickLegalLogo = async (type: 'certFrontImage' | 'certBackImage') => {
    try {
      const list = await chooseImageAndUpload();
      handleValChange(list[0].url, type);
      hasUpload.current = true;
    } catch (e) {
      showError(e?.msg || '上传失败');
    }
  };
  const previewImage = (url: string) => {
    Taro.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  };

  const hasConfirm = useRef(false);
  const handleSubmit = () => {
    hasConfirm.current = true;
    navigateBack();
  };

  Taro.useLoad(() => {
    initVal.current = JSON.parse(JSON.stringify(createWalletStore.info));
  });

  Taro.useUnload(() => {
    console.log('unload', hasConfirm.current, initVal.current);

    if (!hasConfirm.current) {
      handleValChange(initVal.current?.legalFrontImage || '', 'certFrontImage');
      handleValChange(initVal.current?.legalBackImage || '', 'certBackImage');
      handleValChange(initVal.current?.legalName || '', 'name');
      handleValChange(initVal.current?.legalCertNo || '', 'certNo');
      handleValChange(initVal.current?.legalCertValidityType || '0', 'certValidityType');
      handleValChange(initVal.current?.legalCertBeginDate || '', 'certBeginDate');
      handleValChange(initVal.current?.legalCertEndDate || '', 'certEndDate');
    }
  });

  const renderUploadCard = () => {
    return (
      <View className="w-full px-8 py-18 box-border">
        <View className="w-full bg-white rounded-4 p-11 pb-20 box-border flex flex-col items-center">
          <View className="w-full">
            <Text className="text-16 font-semibold">证件图片快速识别</Text>
          </View>
          <View className="w-full mt-6">
            <Text className="text-10 text-6A6A6A">
              请上传有效证件照片，确保证件内容文字清晰可见，证件本身无残缺。
            </Text>
          </View>
          <View className="w-335 h-138 mt-10 flex flex-row justify-between">
            <View>
              {createWalletStore.info.certFrontImage ? (
                <View
                  className="w-160 h-120 relative"
                  onClick={() => previewImage(createWalletStore.info.certFrontImage as string)}
                >
                  <SFImage
                    mode="aspectFit"
                    className="w-full h-full"
                    src={createWalletStore.info.certFrontImage}
                  />
                  <View
                    {...hoverOpacity}
                    className="absolute top-0 right-0 w-16 h-16"
                    onClick={() => handleValChange('', 'certFrontImage')}
                  >
                    <SvgImage name="svg_delete_Image" className="w-16 h-16" />
                  </View>
                </View>
              ) : (
                <View
                  className="w-160 h-120 rounded-8 bg-F3F5F7 flex flex-col items-center"
                  onClick={() => handleClickLegalLogo('certFrontImage')}
                >
                  <SFImage
                    className="w-86 h-60 mt-28"
                    src="https://static.wuyushepin.com/static/img/0103-CZ27Hk.png"
                  />
                </View>
              )}
              <View className="text-center flex flex-row justify-center items-center mt-2">
                <Text className="text-12 text-6A6A6A">身份证人像面</Text>
              </View>
            </View>
            <View>
              {createWalletStore.info.certBackImage ? (
                <View
                  className="w-160 h-120 relative"
                  onClick={() => previewImage(createWalletStore.info.certBackImage as string)}
                >
                  <SFImage
                    mode="aspectFit"
                    className="w-full h-full"
                    src={createWalletStore.info.certBackImage}
                  />
                  <View
                    {...hoverOpacity}
                    className="absolute top-0 right-0 w-16 h-16"
                    onClick={() => handleValChange('', 'certBackImage')}
                  >
                    <SvgImage name="svg_delete_Image" className="w-16 h-16" />
                  </View>
                </View>
              ) : (
                <View
                  className="w-160 h-120 rounded-8 bg-F3F5F7 flex flex-col items-center"
                  onClick={() => handleClickLegalLogo('certBackImage')}
                >
                  <SFImage
                    className="w-86 h-60 mt-28"
                    src="https://static.wuyushepin.com/static/img/0103-BsYkAR.png"
                  />
                </View>
              )}
              <View className="text-center flex flex-row justify-center items-center mt-4">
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
        <View className="pt-4 mb-4">
          <Text className="text-16 font-semibold">身份证信息</Text>
        </View>
        <SFKeyInput
          title="名称"
          value={createWalletStore.info.name}
          onInput={val => handleValChange(val, 'name')}
        />
        <SFKeyInput
          title="身份证号码"
          value={createWalletStore.info.certNo}
          onInput={val => handleValChange(val, 'certNo')}
        />
        <SFKeyCheckbox
          title="证件有效期"
          checkedString="长期有效"
          valueKey="certValidityType"
          trueValue="1"
          falseValue="0"
          checked={createWalletStore.info.certValidityType === '1'}
          onChange={val => handleValChange(String(val), 'certValidityType')}
        />
        <SFKeyValue
          title="开始时间"
          onClick={() => {
            dateShowType.current = 'certBeginDate';
            setDatePopupShow(true);
          }}
          value={formatDateNum(createWalletStore.info.certBeginDate || '')}
        />
        {createWalletStore.info.certValidityType === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'certEndDate';
              setDatePopupShow(true);
            }}
            value={formatDateNum(createWalletStore.info.certEndDate || '')}
          />
        )}
      </View>
    );
  };

  const buttonDisabled = useMemo(() => {
    const { name, certNo, certValidityType, certBeginDate, certEndDate } = createWalletStore.info;
    const longValid = !name || !certNo || !certBeginDate;
    return certValidityType === '0' ? longValid || !certEndDate : longValid;
  }, [createWalletStore.info]);
  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '身份证信息',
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
      <SFDatePicker
        show={datePopupShow}
        onConfirm={({ value }) => handleValChange(value, dateShowType.current)}
        onCancel={() => setDatePopupShow(false)}
        value={[]}
      />
    </SFLayout>
  );
}
