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
  const { containerHeight } = useScrollViewHook({ topHeight: 0, bottomHeight });
  const bottomMargin = pix2px(isIOS() ? bottomSafeArea() : 0) + 'px';
  const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  const dateShowType = useRef<'licenseEndDate' | 'licenseBeginDate'>('licenseBeginDate');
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

  const handleClickLicenseLogo = async () => {
    try {
      const list = await chooseImageAndUpload();
      handleValChange(list[0].url, 'licenseImage');
      hasUpload.current = true;
    } catch (e) {
      showError(e?.msg || '上传失败');
    }
  };
  const hasUpload = useRef(false);
  useEffect(() => {
    if (createWalletStore.info.licenseImage && hasUpload.current) {
      navigateTo({
        url: '/pages/user/applyseller/ocr/index?type=license',
      });
    }
  }, [createWalletStore.info.licenseImage]);
  const previewImage = (url: string) => {
    Taro.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  };

  const hasConfirm = useRef(false);
  const handleSubmit = () => {
    if (createWalletStore.info.regName.length > 64) {
      showError('企业名称不能超过64个字符');
      return false;
    }
    if (!/^[a-zA-Z0-9]{18}$/.test(createWalletStore.info.licenseCode)) {
      showError('请输入正确的统一社会信用代码');
      return false;
    }
    if (createWalletStore.info.licenseCode.length !== 18) {
      showError('统一社会信用代码长度为18位');
      return false;
    }
    hasConfirm.current = true;
    navigateBack();
  };

  Taro.useLoad(() => {
    initVal.current = JSON.parse(JSON.stringify(createWalletStore.info));
    if (initVal.current?.licenseImage && !initVal.current?.licenseCode) {
      // 注册时的营业执照
      navigateTo({
        url: '/pages/user/applyseller/ocr/index?type=license',
      });
    }
  });

  Taro.useUnload(() => {
    console.log('unload', hasConfirm.current, initVal.current);

    if (!hasConfirm.current) {
      handleValChange(initVal.current?.licenseImage || '', 'licenseImage');
      handleValChange(initVal.current?.regName || '', 'regName');
      handleValChange(initVal.current?.licenseCode || '', 'licenseCode');
      handleValChange(initVal.current?.licenseBeginDate || '', 'licenseBeginDate');
      handleValChange(initVal.current?.licenseEndDate || '', 'licenseEndDate');
      handleValChange(initVal.current?.licenseValidityType || '0', 'licenseValidityType');
    }
  });

  const renderUploadCard = () => {
    return (
      <View className="w-full px-8 py-18 box-border">
        <View className="w-full bg-white rounded-4 p-11 pb-20 box-border flex flex-col items-center">
          <View className="w-full">
            <Text className="text-16 font-semibold">营业执照认证</Text>
          </View>
          <View className="w-full mt-6">
            <Text className="text-12 text-6A6A6A">
              请上传有效营业执照，确保证件内容文字清晰可见，证件本身无残缺。
            </Text>
          </View>
          <View className="w-305 h-168 mt-17 bg-F3F5F7 rounded-8 flex flex-col items-center">
            {!createWalletStore.info.licenseImage && (
              <View className="w-139 h-98 mt-26" onClick={handleClickLicenseLogo}>
                <SFImage
                  className="w-139 h-98"
                  src="https://static.wuyushepin.com/static/img/0103-H4YUYa.png"
                  cdnWidth={139}
                />
              </View>
            )}
            {!createWalletStore.info.licenseImage && (
              <View className="w-full flex flex-row justify-center items-center text-center mt-11">
                <Text className="text-12 text-6A6A6A ">上传营业执照，快速图片识别信息</Text>
              </View>
            )}
            {createWalletStore.info.licenseImage && (
              <View
                className="w-full h-full relative"
                onClick={() => previewImage(createWalletStore.info.licenseImage as string)}
              >
                <SFImage
                  mode="aspectFit"
                  className="w-full h-full"
                  src={createWalletStore.info.licenseImage}
                />
                <View
                  {...hoverOpacity}
                  className="absolute top-0 right-0 w-16 h-16"
                  onClick={() => handleValChange('', 'licenseImage')}
                >
                  <SvgImage name="svg_delete_Image" className="w-16 h-16" />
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
          <Text className="text-16 font-semibold ">基本信息</Text>
        </View>
        <SFKeyInput
          title="企业名称"
          rightWidth="70%"
          value={createWalletStore.info.regName}
          onInput={val => handleValChange(val, 'regName')}
        />
        <SFKeyInput
          title="统一社会信用代码"
          value={createWalletStore.info.licenseCode}
          onInput={val => handleValChange(val, 'licenseCode')}
        />
        <SFKeyCheckbox
          title="营业执照有效期"
          checkedString="长期有效"
          valueKey="licenseValidityType"
          trueValue="1"
          falseValue="0"
          checked={createWalletStore.info.licenseValidityType === '1'}
          onChange={val => handleValChange(String(val), 'licenseValidityType')}
        />
        <SFKeyValue
          title="成立时间"
          onClick={() => {
            dateShowType.current = 'licenseBeginDate';
            setDatePopupShow(true);
          }}
          value={formatDateNum(createWalletStore.info.licenseBeginDate)}
        />
        {createWalletStore.info.licenseValidityType === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'licenseEndDate';
              setDatePopupShow(true);
            }}
            value={formatDateNum(createWalletStore.info.licenseEndDate || '')}
          />
        )}
      </View>
    );
  };

  const disabled = useMemo(() => {
    const validKey = ['regName', 'licenseCode', 'licenseValidityType', 'licenseBeginDate'];
    if (createWalletStore.info.licenseValidityType === '0') {
      validKey.push('licenseEndDate');
    }
    return !validKey.every(key => createWalletStore.info[key]);
  }, [createWalletStore.info]);
  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '营业执照认证',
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
          disabled={disabled}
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
