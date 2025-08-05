import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import SFKeyValue from '@/components/SFKeyValue';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { useCreateWalletStore } from '@/store';
import { isIOS } from '@/utils/platform';
import { bottomSafeArea, pix2px } from '@/utils/screen';
import { Text, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { getOcrIdCard, getOcrLicense } from '@/utils/ocr';
import { useEffect, useMemo, useRef, useState } from 'react';
import { IOpenUserAccountReq } from '@/store/createwallet';
import SFKeyInput from '@/components/SFKeyInput';
import SFKeyCheckbox from '@/components/SFKeyCheckbox';
import SFDatePicker from '@/components/SFDatePicker';
import { formatDateNum } from '@/utils/tools';
import SvgImage from '@/components/base/SvgImage';
import Loading from '@/components/base/Loading';
import { showError } from '@/utils/toast';

export default function Ocr() {
  const { params }: any = Taro.useRouter();
  const type = params.type;
  const createWalletStore = useCreateWalletStore(); // Info全局对象
  const [ocrInfo, setOcrInfo] = useState<any>({});
  const bottomMargin = pix2px(isIOS() ? bottomSafeArea() : 0) + 'px';
  const bottomHeight = (isIOS() ? bottomSafeArea() : 0) + pix2px(77);
  const { containerHeight } = useScrollViewHook({ topHeight: 0, bottomHeight });
  const [datePopupShow, setDatePopupShow] = useState<boolean>(false);
  const dateShowType = useRef<'endDate' | 'beginDate'>('beginDate');

  const loadingText = useRef('处理中');
  const [showLoading, setShowLoading] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (loadingText.current === '处理完成' && imgLoaded) {
      setTimeout(() => {
        setShowLoading(false);
      }, 1000);
    }
  }, [loadingText.current, imgLoaded]);

  const changeVal = (value: string, key: keyof IOpenUserAccountReq) => {
    createWalletStore.setValue(key, value);
  };
  const changeOcrInfoVal = (val: string, key: any) => {
    console.log('🚀 ~ changeOcrInfoVal ~ key:', val, key);

    let _key = key;
    if (['endDate', 'beginDate'].includes(key)) {
      _key = key === 'endDate' ? 'validToDate' : 'validFromDate';
    }
    setOcrInfo({ ...ocrInfo, [_key]: val });
  };

  const getLicenseInfo = async (url: string) => {
    const { res, err } = await getOcrLicense(url);
    if (err || !res) {
      loadingText.current = '处理完成';
      showError('识别失败');
      return;
    }
    if (res.validToDate === '29991231') {
      res.validToDate = '';
      res.validPeriod = '1';
    } else {
      res.validPeriod = '0';
    }
    setOcrInfo(res);
    loadingText.current = '处理完成';
  };

  const getLegalInfo = async (url: string) => {
    const { res, err } = await getOcrIdCard(url, type === 'legalFront' ? 0 : 1);
    if (err || !res) {
      loadingText.current = '处理完成';
      showError('识别失败');
      return;
    }
    console.log('🚀 ~ getOcrInfo ~ res:', res);
    let validFromDate = '';
    let validToDate = '';
    let validPeriod = '';
    if (type === 'legalBack') {
      // 处理识别时间
      const dateRange = (res.back.validPeriod || '').split('-');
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
      type === 'legalFront'
        ? { name: res.face.name, idNumber: res.face.idNumber }
        : { validFromDate, validToDate, validPeriod },
    );
    loadingText.current = '处理完成';
  };

  const getCertInfo = async (url: string) => {
    const { res, err } = await getOcrIdCard(url, type === 'certFront' ? 0 : 1);
    if (err || !res) {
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
      const dateRange = (res.back.validPeriod || '').split('-');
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
        ? { name: res.face.name, idNumber: res.face.idNumber }
        : { validFromDate, validToDate, validPeriod },
    );
    loadingText.current = '处理完成';
  };

  const hasConfirm = useRef(false);
  useEffect(() => {
    hasConfirm.current &&
      setTimeout(() => {
        Taro.navigateBack();
      }, 200);
  }, [createWalletStore.info]);
  const handleSubmit = () => {
    if (disabled) return;
    hasConfirm.current = true;
    if (type === 'license') {
      changeVal(ocrInfo.companyName, 'regName');
      changeVal(ocrInfo.creditCode, 'licenseCode');
      changeVal(ocrInfo.validPeriod, 'licenseValidityType');
      changeVal(ocrInfo.validFromDate, 'licenseBeginDate');
      changeVal(ocrInfo.validToDate, 'licenseEndDate');
    } else if (type === 'legalFront') {
      changeVal(ocrInfo.name, 'legalName');
      changeVal(ocrInfo.idNumber, 'legalCertNo');
    } else if (type === 'legalBack') {
      changeVal(ocrInfo.validPeriod, 'legalCertValidityType');
      changeVal(ocrInfo.validFromDate.replace('.', '').replace('.', ''), 'legalCertBeginDate');
      changeVal(
        ocrInfo.validToDate ? ocrInfo.validToDate.replace('.', '').replace('.', '') : '',
        'legalCertEndDate',
      );
    } else if (type === 'certFront') {
      changeVal(ocrInfo.name, 'name');
      changeVal(ocrInfo.idNumber, 'certNo');
    } else if (type === 'certBack') {
      changeVal(ocrInfo.validPeriod, 'certValidityType');
      changeVal(ocrInfo.validFromDate.replace('.', '').replace('.', ''), 'certBeginDate');
      changeVal(
        ocrInfo.validToDate ? ocrInfo.validToDate.replace('.', '').replace('.', '') : '',
        'certEndDate',
      );
    }
  };

  const cardImageUrl = useMemo(() => {
    switch (type) {
      case 'license':
        return createWalletStore.info.licenseImage;
      case 'legalFront':
        return createWalletStore.info.legalFrontImage;
      case 'legalBack':
        return createWalletStore.info.legalBackImage;
      case 'certFront':
        return createWalletStore.info.certFrontImage;
      case 'certBack':
        return createWalletStore.info.certBackImage;
    }
    return '';
  }, [type]);
  useEffect(() => {
    if (cardImageUrl) {
      // OCR识别
      if (type === 'license') {
        getLicenseInfo(cardImageUrl);
      } else if (type === 'legalFront' || type === 'legalBack') {
        getLegalInfo(cardImageUrl);
      } else if (type === 'certFront' || type === 'certBack') {
        getCertInfo(cardImageUrl);
      }
    }
  }, [cardImageUrl]);

  const previewImage = (url: string) => {
    Taro.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  };

  const renderUploadCard = () => {
    return (
      <View className="w-full px-8 py-18 box-border">
        <View
          className="w-full bg-white px-4 box-border relative"
          onClick={() => previewImage(cardImageUrl as string)}
        >
          <SFImage
            mode="aspectFit"
            className="w-full h-236 box-border"
            src={cardImageUrl}
            onLoad={() => setImgLoaded(true)}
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

  const renderLicenseInfo = () => {
    return (
      <View className="box-border flex flex-col mx-8 px-8 pb-12 bg-white w-359">
        <View className="pt-4 mb-4">
          <Text className="text-16 font-semibold">识别信息</Text>
        </View>
        <SFKeyInput
          showMore={false}
          placeholder="待自动录入"
          rightWidth="70%"
          title="企业名称"
          value={ocrInfo.companyName}
          onInput={val => changeOcrInfoVal(val, 'companyName')}
        />
        <SFKeyInput
          showMore={false}
          placeholder="待自动录入"
          title="统一社会信用代码"
          value={ocrInfo.creditCode}
          onInput={val => changeOcrInfoVal(val, 'creditCode')}
        />
        <SFKeyCheckbox
          title="营业执照有效期"
          checkedString="长期有效"
          valueKey="licenseValidityType"
          trueValue="1"
          falseValue="0"
          checked={ocrInfo.validPeriod === '1'}
          onChange={val => changeOcrInfoVal(String(val), 'validPeriod')}
        />
        <SFKeyValue
          title="成立时间"
          onClick={() => {
            dateShowType.current = 'beginDate';
            setDatePopupShow(true);
          }}
          value={formatDateNum(ocrInfo.validFromDate)}
        />
        {ocrInfo.validPeriod === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'endDate';
              setDatePopupShow(true);
            }}
            value={formatDateNum(ocrInfo.validToDate)}
          />
        )}
      </View>
    );
  };

  const renderLegalFrontInfo = () => {
    return (
      <View className="box-border flex flex-col mx-8 px-8 pb-12 bg-white w-359">
        <View className="text-16 font-semibold pt-4 mb-4">识别信息</View>
        <SFKeyInput
          showMore={false}
          placeholder="待自动录入"
          title={type === 'legalFront' ? '法人姓名' : '姓名'}
          value={ocrInfo.name}
          onInput={val => changeOcrInfoVal(String(val), 'name')}
        />
        <SFKeyInput
          showMore={false}
          placeholder="待自动录入"
          title="身份证号码"
          value={ocrInfo.idNumber}
          onInput={val => changeOcrInfoVal(String(val), 'idNumber')}
        />
      </View>
    );
  };

  const renderLegalBackInfo = () => {
    return (
      <View className="box-border flex flex-col mx-8 px-8 pb-12 bg-white w-359">
        <View className="text-16 font-semibold pt-4 mb-4">识别信息</View>
        <SFKeyCheckbox
          title="证件有效期"
          checkedString="长期有效"
          valueKey="validPeriod"
          trueValue="1"
          falseValue="0"
          checked={ocrInfo.validPeriod === '1'}
          onChange={val => changeOcrInfoVal(String(val), 'validPeriod')}
        />
        <SFKeyValue
          title="开始时间"
          onClick={() => {
            dateShowType.current = 'beginDate';
            setDatePopupShow(true);
          }}
          value={formatDateNum(ocrInfo.validFromDate)}
        />
        {ocrInfo.validPeriod === '0' && (
          <SFKeyValue
            title="结束时间"
            onClick={() => {
              dateShowType.current = 'endDate';
              setDatePopupShow(true);
            }}
            value={formatDateNum(ocrInfo.validToDate)}
          />
        )}
      </View>
    );
  };

  const disabled = useMemo(() => {
    if (type === 'license') {
      const validKey = ['companyName', 'creditCode', 'validPeriod', 'validFromDate'];
      if (ocrInfo.validPeriod === '0') {
        validKey.push('validToDate');
      }
      return !validKey.every(key => ocrInfo[key]);
    }
    if (type === 'legalFront' || type === 'certFront') {
      const validKey = ['name', 'idNumber'];
      return !validKey.every(key => ocrInfo[key]);
    }
    if (type === 'legalBack' || type === 'certBack') {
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
        title: type === 'license' ? '营业执照信息' : '证件识别',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-F9F9F9"
    >
      <KeyboardAwareScrollView scrollY style={{ flex: 1 }}>
        {renderUploadCard()}
        {type === 'license'
          ? renderLicenseInfo()
          : type === 'legalFront' || type === 'certFront'
            ? renderLegalFrontInfo()
            : renderLegalBackInfo()}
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
