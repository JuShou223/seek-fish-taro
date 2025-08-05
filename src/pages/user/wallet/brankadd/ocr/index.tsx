import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import SFKeyValue from '@/components/SFKeyValue';
import SFLayout from '@/layouts';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { isIOS } from '@/utils/platform';
import { navigateBack, navigateTo } from '@/utils/router';
import { bottomSafeArea, pix2px, px2pix } from '@/utils/screen';
import { Text, View } from '@tarojs/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IBankInfo, useBankInfoStore } from '@/store/bank';
import Taro from '@tarojs/taro';
import { getOcrBankCard, getOcrIdCard } from '@/utils/ocr';
import SFKeyInput from '@/components/SFKeyInput';
import SFKeyCheckbox from '@/components/SFKeyCheckbox';
import SFDatePicker from '@/components/SFDatePicker';
import SvgImage from '@/components/base/SvgImage';
import Loading from '@/components/base/Loading';
import { formatDateNum } from '@/utils/tools';
import { showError } from '@/utils/toast';
import classNames from 'classnames';
// import LoadingImg from '@/assets/images/loading.png';

export default function OcrBankOrCert() {
  const bankInfo = useBankInfoStore(); // Info全局对象
  const bottomHeight = isIOS() ? bottomSafeArea() : 0;
  const { containerHeight } = useScrollViewHook({ topHeight: 0, bottomHeight });
  const bottomMargin = pix2px(isIOS() ? bottomSafeArea() : 0) + 'px';
  const route = Taro.useRouter();
  const type = route.params.type;
  const [ocrInfo, setOcrInfo] = useState<any>({
    idNumber: '',
    cardNo: '',
    validFromDate: '',
    validToDate: '',
    validPeriod: '',
  });
  const dateShowType = useRef<'endDate' | 'beginDate'>('beginDate');
  const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  const loadingText = useRef('处理中');
  const [showLoading, setShowLoading] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);
  // const defaultRatio = 1; // 默认宽高比例
  // const [ratio, setRatio] = useState(defaultRatio);

  const onImgLoaded = (v: any) => {
    // if (v.detail) {
    //   const { width, height } = v.detail;
    //   console.log('🚀 ~ onImgLoaded ~ width, height:', width, height);

    //   setRatio(width / height);
    // }
    setImgLoaded(true);
  };

  useEffect(() => {
    if (loadingText.current === '处理完成' && imgLoaded) {
      setTimeout(() => {
        setShowLoading(false);
      }, 1000);
    }
  }, [loadingText.current, imgLoaded]);

  const handleValChange = useCallback(
    (value: string | number | boolean, key: keyof IBankInfo) => {
      console.log('handleValChange', value, key);
      let _val = value;
      //   if (key === 'registerType') _val = value === '个人用户' ? 1 : 0;
      bankInfo.setValue(key, _val);
      //   setWarningPopupShow(false);
    },
    [bankInfo.info],
  );
  const changeOcrInfoVal = (val: string, key: any) => {
    console.log('🚀 ~ changeOcrInfoVal ~ key:', val, key);

    let _key = key;
    if (['endDate', 'beginDate'].includes(key)) {
      _key = key === 'endDate' ? 'validToDate' : 'validFromDate';
    }
    setOcrInfo({ ...ocrInfo, [_key]: val });
  };

  const getBankInfo = async (url: string) => {
    const { err, res } = await getOcrBankCard(url);
    if (!err && res) {
      setOcrInfo({ cardNo: res.cardNumber });
      loadingText.current = '处理完成';
    } else {
      loadingText.current = '处理完成';
      showError('识别失败');
    }
  };

  const getLegalFrontInfo = async (url: string) => {
    const { err, res } = await getOcrIdCard(url, type === 'certFront' ? 0 : 1);
    if (err) {
      loadingText.current = '处理完成';
      showError('识别失败');
      return;
    }
    console.log('🚀 ~ getOcrInfo ~ res:', res);
    let validFromDate = '';
    let validToDate = '';
    let validPeriod = '';
    if (type === 'certBack') {
      // 处理识别时间
      const dateRange = (res?.back.validPeriod || '').split('-');
      validFromDate = dateRange[0];
      if (dateRange[1] === '长期') {
        validToDate = '';
        validPeriod = '1';
      } else {
        validToDate = dateRange[1];
        validPeriod = '0';
      }
    }
    setOcrInfo(
      type === 'certFront'
        ? { ...ocrInfo, idNumber: res?.face.idNumber }
        : { ...ocrInfo, validFromDate, validToDate, validPeriod },
    );
    loadingText.current = '处理完成';
  };

  useEffect(() => {
    console.log(ocrInfo);
  }, [ocrInfo]);

  let hasConfirm = useRef(false);
  useEffect(() => {
    hasConfirm.current &&
      setTimeout(() => {
        Taro.navigateBack();
      }, 200);
  }, [bankInfo.info]);
  const handleSubmit = () => {
    if (disabled) return;
    hasConfirm.current = true;
    if (type === 'bank') {
      handleValChange(ocrInfo.cardNo, 'cardNo');
    } else if (type === 'certFront') {
      handleValChange(ocrInfo.idNumber, 'certNo');
    } else if (type === 'certBack') {
      handleValChange(ocrInfo.validPeriod === '1' ? 1 : 0, 'certValidityType');
      handleValChange(ocrInfo.validFromDate, 'certBeginDate');
      handleValChange(ocrInfo.validToDate, 'certEndDate');
    }
  };

  const cardImageUrl = useMemo(() => {
    switch (type) {
      case 'bank':
        return bankInfo.info.bankCardImage;
      case 'certFront':
        return bankInfo.info.certFrontImage || '';
      case 'certBack':
        return bankInfo.info.certBackImage || '';
    }
    return '';
  }, [type]);
  useEffect(() => {
    if (cardImageUrl) {
      // OCR识别
      if (type === 'bank') {
        getBankInfo(cardImageUrl);
      } else {
        getLegalFrontInfo(cardImageUrl);
      }
    }
  }, [cardImageUrl]);

  const previewImage = (url: string) => {
    Taro.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  };

  const renderUploadCert = () => {
    return (
      <View className="w-full px-8 py-14 box-border">
        <View
          className="w-full bg-white px-4 box-border relative flex flex-col items-center justify-center"
          onClick={() => previewImage(cardImageUrl as string)}
        >
          <SFImage
            className="h-236 box-border"
            mode="aspectFit"
            src={cardImageUrl}
            onLoad={v => onImgLoaded(v)}
          />
          {showLoading}
          {showLoading && (
            <View className="w-full h-full top-0 left-0 flex flex-col items-center justify-center absolute bg-00000080">
              {loadingText.current === '处理中' ? (
                <Loading size="custom" className="w-36 h-36" />
              ) : (
                <SvgImage name="svg_upload_success" className="w-33 h-26" />
              )}
              <Text className="text-14 text-white mt-2">{loadingText.current}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderBankCardForm = () => {
    return (
      <>
        <SFKeyInput
          showMore={false}
          placeholder="待自动录入"
          title="银行卡号"
          value={ocrInfo.cardNo}
          onInput={val => changeOcrInfoVal(val, 'cardNo')}
        />
      </>
    );
  };

  const renderCertFrontForm = () => {
    return (
      <SFKeyInput
        showMore={false}
        placeholder="待自动录入"
        title="证件号码"
        value={ocrInfo.idNumber}
        onInput={val => changeOcrInfoVal(val, 'idNumber')}
      />
    );
  };

  const renderCertBackForm = () => {
    return (
      <>
        <SFKeyCheckbox
          title="证件有效期"
          checkedString="长期有效"
          valueKey="licenseValidityType"
          trueValue="1"
          falseValue="0"
          checked={ocrInfo.validPeriod === '1'}
          onChange={val => changeOcrInfoVal(String(val), 'validPeriod')}
        />
        <SFKeyValue
          placeholder="待自动录入"
          title="开始时间"
          value={formatDateNum(ocrInfo.validFromDate)}
          onClick={() => {
            dateShowType.current = 'beginDate';
            setDatePopupShow(true);
          }}
        />
        {ocrInfo.validPeriod === '0' && (
          <SFKeyValue
            placeholder="待自动录入"
            title="结束时间"
            value={formatDateNum(ocrInfo.validToDate)}
            onClick={() => {
              dateShowType.current = 'endDate';
              setDatePopupShow(true);
            }}
          />
        )}
      </>
    );
  };

  const renderForm = () => {
    return (
      <View className="box-border flex flex-col mx-8 px-8 pb-12 bg-white w-359">
        <View className="pt-4 mb-4">
          <Text className="text-16 font-semibold">基本信息</Text>
        </View>
        {type === 'bank'
          ? renderBankCardForm()
          : type === 'certFront'
            ? renderCertFrontForm()
            : renderCertBackForm()}
      </View>
    );
  };

  const disabled = useMemo(() => {
    if (type === 'bank') {
      const validKey = ['cardNo'];
      return !validKey.every(key => ocrInfo[key]);
    }
    if (type === 'certFront') {
      const validKey = ['idNumber'];
      return !validKey.every(key => ocrInfo[key]);
    }
    if (type === 'certBack') {
      const validKey = ['validPeriod', 'validFromDate'];
      if (ocrInfo.validPeriod === '0') {
        validKey.push('validToDate');
      }
      return !validKey.every(key => ocrInfo[key]);
    }
    return true;
  }, [ocrInfo]);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: type === 'bank' ? '银行卡识别' : '身份认证',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-F9F9F9"
    >
      <KeyboardAwareScrollView scrollY style={{ flex: 1 }}>
        {renderUploadCert()}
        {renderForm()}
      </KeyboardAwareScrollView>
      <View
        className="box-border w-full px-16 pt-10 pb-16 h-77"
        style={{ marginBottom: bottomMargin }}
      >
        <SFButton type="black" size="large" disabled={disabled} onClick={handleSubmit}>
          确认信息
        </SFButton>
      </View>
      <SFDatePicker
        show={datePopupShow}
        onConfirm={({ value }) => changeOcrInfoVal(value, dateShowType.current)}
        onCancel={() => setDatePopupShow(false)}
        value={[]}
      />
    </SFLayout>
  );
}
