/*
 * @Author: bruce
 * @Date: 2024-08-11 10:39:57
 * @FilePath: /seek-fish-taro/src/pages/user/settings/storeset/index.tsx
 * @Description:
 */
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { View, Text, Image, Input } from '@tarojs/components';
import { showError, showSuccess } from '@/utils/toast';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import SFUploader, { IUploaderFile } from '@/components/SFUploader';
import { useStoreInfo } from '@/pages/user/hooks/useStoreInfo';
import SFLayout from '@/layouts';
import InputItem from '@/pages/user/components/InputItem';
import SvgImage from '@/components/base/SvgImage';
import FloatLayout from '@/components/base/FloatLayout';
import SFImage from '@/components/SFImage';
import './index.scss';
import SpecModal from './components/SpecModal';

const businessLicenseImagesKey = 'businessLicenseImages';

export default function StoreSet() {
  const [show, setShow] = useState(false);
  const [businessLicenseNumber, setBusinessLicenseNumber] = useState('');
  const modalTitle = useRef('');
  const initVal = useRef('');
  const formKeyName = useRef('');
  const [showDemoPanel, setShowDemoPanel] = useState(false);

  const { storeInfo, onGetStoreInfo }: any = useStoreInfo();

  const businessLicenseNumberConfirm = val => {
    formKeyName.current = 'businessLicenseNumber';
    if (formKeyName.current === 'businessLicenseNumber' && val.length !== 18) {
      showError('统一社会信用代码长度为18位');
      return false;
    }
    setBusinessLicenseNumber(val);
    handleConfim(val);
  };

  const handleConfim = async value => {
    if (!value) return;
    const sellerInfo = {};
    if (formKeyName.current !== businessLicenseImagesKey) {
      sellerInfo[formKeyName.current] = value;
    } else {
      sellerInfo[businessLicenseImagesKey] = sellerInfo[businessLicenseImagesKey]
        ? [...sellerInfo[businessLicenseImagesKey], value]
        : [value];
    }

    // storeData
    console.log('newStoreInfo:', formKeyName.current, sellerInfo);
    const { res, err } = await request.post('member-service/sellerInfo/updateStoreInfo', {
      sellerInfo,
    });
    if (res) {
      onGetStoreInfo();
      onParentModalClose();
    }
  };

  const handleUpload = async (file: IUploaderFile[], key: string) => {
    if (!file.length && key === businessLicenseImagesKey) {
      // 删除并保存
      console.log('删除了营业执照');

      const { res, err } = await request.post('member-service/sellerInfo/updateStoreInfo', {
        sellerInfo: {
          businessLicenseImages: [],
        },
      });
      if (res) {
        onGetStoreInfo();
        onParentModalClose();
      }
    }
    if (!file[0]?.id) return;
    formKeyName.current = key;
    if (file.length === 1) {
      handleConfim(file[0]?.id);
    }
  };

  const getBusinessImagesList = (images: string[]) => {
    return images?.length > 0
      ? images?.map(item => {
          return { url: item };
        })
      : [];
  };

  const onParentModalConfirm = (value: string) => {
    handleConfim(value);
  };

  const onParentModalClose = () => {
    console.log('关闭弹窗');

    setShow(false);
  };

  useEffect(() => {
    onGetStoreInfo();
  }, []);

  useEffect(() => {
    setBusinessLicenseNumber(storeInfo?.businessLicenseNumber);
  }, [storeInfo]);

  const KeyValueItem: React.FC<{
    label: string;
    value: string;
    formKey: string;
    showRightArrow?: boolean;
  }> = React.memo(({ label, value, formKey, showRightArrow = true }) => {
    const handleOpenModal = () => {
      if (!showRightArrow) return;
      modalTitle.current = label;
      initVal.current = value;
      formKeyName.current = formKey;
      setShow(true);
    };

    return (
      <View
        className="box-border flex flex-row items-center justify-between w-full h-40 bg-white border-b-1px"
        onClick={() => handleOpenModal()}
      >
        <Text className="font-medium text-2C2A2D text-14">{label}</Text>
        <View className="flex flex-row items-center">
          <View className="mr-4">
            <Text className="font-medium text-2C2A2D text-14">{value ? value : '-'}</Text>
          </View>
          {showRightArrow && <SvgImage name="svg_right-arrow" className="h-12 w-7" />}
        </View>
      </View>
    );
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '店铺信息', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="flex w-full h-full">
        {storeInfo && (
          <View className="w-full px-16 mt-23">
            <View className="flex flex-col items-center justify-center">
              <SFUploader
                onUploaded={file => handleUpload(file as any, 'storeLogo')}
                initialFileList={[
                  {
                    url: storeInfo.storeLogo,
                  },
                ]}
                sizeLimit={10 * 1024 * 1024}
                className="w-75 h-75"
                style={{ width: 75, height: 75 }}
              />
              <View
                className="flex flex-row items-center text-black mt-14 text-12"
                onClick={() => navigateTo({ url: `/pages/goods/shop/index?id=${storeInfo.id}` })}
              >
                <Text>店铺ID</Text>
                <Text className="mx-4">{storeInfo.id}</Text>
                <SvgImage name="svg_right-arrow" className="h-12 w-7" />
              </View>
            </View>
            <View className="box-border w-full mt-30">
              <KeyValueItem
                label="店铺名称"
                value={storeInfo.storeName}
                formKey="storeName"
                showRightArrow
              />
              <KeyValueItem
                label="邀请人"
                value={storeInfo.invitationCode}
                formKey="inviteCode"
                showRightArrow={false}
              />
              <KeyValueItem
                label="客服电话"
                value={storeInfo.contactPhone}
                formKey="contactPhone"
                showRightArrow
              />
              {/* <InputItem
                key="统一社会信用代码"
                label="统一社会信用代码"
                value={businessLicenseNumber}
                placeholder="请输入"
                onConfirm={businessLicenseNumberConfirm}
              /> */}
              <View className="box-border pt-7">
                <Text className="h-48 font-medium text-2C2A2D text-14">营业执照</Text>
                <View className="flex flex-row w-full">
                  <SFUploader
                    onUploaded={file => handleUpload(file as any, businessLicenseImagesKey)}
                    initialFileList={getBusinessImagesList(storeInfo.businessLicenseImagesUrls)}
                    className="mt-12"
                    sizeLimit={30 * 1024 * 1024}
                  />
                </View>

                <View className="w-full mt-12 text-6A6A6A text-12">
                  <View
                    className="flex flex-row items-center"
                    onClick={() => setShowDemoPanel(true)}
                  >
                    <Text className="mr-8">示例</Text>
                    <SvgImage name="svg_question-circle" className="w-12 h-12" />
                  </View>
                  <Text className="w-full mt-5">
                    支持jpg，jpeg，png，pdf格式。文件大小不能超过30M。
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
        <SpecModal
          initValue={initVal.current}
          title={modalTitle.current}
          isOpened={show}
          required
          hanldeModalClose={onParentModalClose}
          handleModalConfirm={onParentModalConfirm}
        />
        <FloatLayout
          isOpened={showDemoPanel}
          onClose={() => setShowDemoPanel(false)}
          showCloseIcon={false}
        >
          <View className="box-border flex flex-col items-center w-full bg-white h-538 pt-94">
            <SFImage
              className="w-293 h-198"
              src="https://static.wuyushepin.com/static/img/1014-hWlNYl.png"
              cdnWidth={293}
            />
            <Text className="mt-20 text-14 text-2C2A2D mx-28">
              请参考图示提供营业执照，确保证件内容文字清晰可见，证件本身无残缺
            </Text>
          </View>
        </FloatLayout>
      </View>
    </SFLayout>
  );
}
