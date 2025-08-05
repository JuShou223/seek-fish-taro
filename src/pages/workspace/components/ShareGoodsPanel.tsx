import FloatLayout from '@/components/base/FloatLayout';
import SvgImage from '@/components/base/SvgImage';
import { useAccountStore } from '@/store/account';
import { hoverOpacity } from '@/style/tools';
import { isIOS, isRN } from '@/utils/platform';
import { navigateTo } from '@/utils/router';
import { type ITouchEvent, Text, View } from '@tarojs/components';
import React, { useState, useEffect } from 'react';
import request from '@/utils/request';
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import Taro from '@tarojs/taro';
import { showInfo } from '@/utils/toast';
import { shareImage, shareText } from '@/libs/wechat';
import Modal from '@/components/base/Modal';

interface IProps {
  isOpened: boolean;
  spuId?: string | number | null;
  onClose: () => void;
  helpText?: string;
  wxShare?: (type: string) => void;
}

const SelectCreateTypePanel: React.FC<IProps> = ({
  isOpened,
  onClose,
  spuId,
  helpText,
  wxShare,
}) => {
  const [over, setOver] = useState(false);
  const [spuInfo, setSpuInfo] = useState<any>({});
  const [showMoreModal, setShowMoreModal] = useState(false);

  const init = async () => {
    const { res, err } = await request.get<IGoodsDetail>('goods-service/goodsSpu/getSpuDetail', {
      id: spuId,
    });
    if (res) {
      setSpuInfo(res);
      setOver(true);
    } else {
      setTimeout(() => {
        onClose();
      }, 300);
    }
  };

  useEffect(() => {
    if (isOpened) {
      if (!spuId) {
        setTimeout(() => {
          onClose();
        }, 300);
      } else {
        init();
      }
    }
  }, [isOpened]);

  const copyText = (str: string) =>
    new Promise<void>((resolve, reject) => {
      if (!str) return reject();
      Taro.setClipboardData({
        data: str, //要被复制的内容
        success: () => {
          resolve();
          //复制成功的回调函数
        },
      });
    });

  const shareOne = async (e: ITouchEvent) => {
    e?.stopPropagation?.();
    showInfo('文案已复制到粘贴板，可复制到朋友圈发布');
    setTimeout(async () => {
      await shareImage(
        spuInfo.spuImage + '?x-oss-process=image/resize,w_300,w_300,m_mfit,limit_1',
        1,
      );
      setTimeout(async () => {
        await copyText(spuInfo.goodsName);
        setTimeout(() => {
          showInfo('分享成功');
        }, 500);
      }, 300);
      onClose();
    }, 800);
    // setTimeout(async () => {
    // }, 300);
  };

  const downloadImgToLocal = (url: any) => {
    return new Promise((resolve, reject) => {
      Taro.downloadFile({
        url,
        success: res => {
          if (res.tempFilePath) {
            resolve(res.tempFilePath);
          } else {
            reject(res);
          }
        },
        fail: () => {
          reject('图片下载失败');
        },
      });
    });
  };

  const saveLocalImageForLocalPath = (localPath: any) => {
    return new Promise((resolve, reject) => {
      Taro.saveImageToPhotosAlbum({
        filePath: localPath,
        complete: function () {
          resolve('');
        },
      });
    });
  };

  const shareMore = async (e: ITouchEvent) => {
    e?.stopPropagation?.();
    Taro.showLoading();
    onClose();
    const promiseList: any = [];
    (spuInfo?.spuImages || []).forEach(url => {
      if (url && (url.startsWith('http:') || url.startsWith('https:'))) {
        promiseList.push(downloadImgToLocal(url));
      }
    });
    const localPathList = await Promise.all(promiseList);
    const promiseListSave: any = [];
    (localPathList || []).forEach(url => {
      promiseList.push(saveLocalImageForLocalPath(url));
    });
    await Promise.all(promiseListSave);
    Taro.hideLoading();
    await copyText(spuInfo.goodsName);
    setTimeout(() => {
      setShowMoreModal(true);
    }, 1000);
  };

  const moreToWx = async () => {
    await shareImage('', 1);
    setTimeout(async () => {
      await copyText(spuInfo.goodsName);
    }, 300);
    onModalClose();
  };

  const onModalClose = () => {
    setShowMoreModal(false);
  };

  const optionOne = () => (
    <View className="w-80 mb-10 relative" onClick={shareOne}>
      <View
        className="bg-red flex absolute rounded-xl px-4 py-2 z-1 overflow-hidden"
        style={{ top: -5, right: 0 }}
      >
        <Text className="text-white" style={{ fontSize: 10 }}>
          单图
        </Text>
      </View>
      <View className="bg-FFFFFF w-fit mx-auto px-4 py-4 mb-4 rounded-sm">
        <SvgImage name="svg_wechat_friends" className="h-44 w-44" />
      </View>
      <View className="text-14 text-3A3A3A text-center">
        <Text className="text-center">微信朋友圈</Text>
      </View>
    </View>
  );

  const optionMore = () => (
    <View className="w-80 mb-10 relative" onClick={shareMore}>
      <View
        className="bg-red flex absolute rounded-xl px-4 py-2 z-1 overflow-hidden"
        style={{ top: -5, right: 0 }}
      >
        <Text className="text-white" style={{ fontSize: 10 }}>
          多图
        </Text>
      </View>
      <View className="bg-FFFFFF w-fit mx-auto px-4 py-4 mb-4 rounded-sm">
        <SvgImage name="svg_wechat_friends" className="h-44 w-44" />
      </View>
      <View className="text-14 text-3A3A3A text-center">
        <Text className="text-center">微信朋友圈</Text>
      </View>
    </View>
  );

  const optionWechat = () => (
    <View className="w-80 mb-10 relative" onClick={() => wxShare?.('wechat')}>
      <View className="bg-FFFFFF w-fit mx-auto px-4 py-4 mb-4 rounded-sm">
        <SvgImage name="svg_share_wechat" className="h-44 w-44" />
      </View>
      <View className="text-14 text-3A3A3A text-center">
        <Text className="text-center">分享到微信</Text>
      </View>
    </View>
  );

  return (
    <View>
      <FloatLayout
        isOpened={isOpened}
        onClose={onClose}
        showCloseIcon
        height={200}
        panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: '#f6f6f6' }}
      >
        <View className="box-border flex flex-col items-center w-full p-16">
          <View className="font-medium text-black text-16">分享到</View>
          <View className="flex flex-row flex-nowrap justify-start w-full pt-24 gap-10">
            {optionOne()}
            {spuInfo?.spuImages?.length > 1 && optionMore()}
            {wxShare && optionWechat()}
          </View>
        </View>
        {helpText && (
          <View className="w-full">
            <Text className="text-86909C text-center">{helpText}</Text>
          </View>
        )}
      </FloatLayout>
      <View>
        <Modal
          title="提示"
          hideCancel
          isOpened={showMoreModal}
          onClose={onModalClose}
          onConfirm={moreToWx}
        >
          <View className="flex flex-col content-center">
            <View className="flex flex-row px-24 py-12">
              <SvgImage name="svg_goods_create_success" className="h-22 w-22 mr-6" />
              <Text className="text-16 text-2C2A2D">
                {
                  spuInfo?.spuImages?.filter(
                    url => url && (url.startsWith('http:') || url.startsWith('https:')),
                  )?.length
                }
                张商品图已保存到手机相册
              </Text>
            </View>
            <View className="flex flex-row px-24 py-12 pb-30">
              <SvgImage name="svg_goods_create_success" className="h-22 w-22 mr-6" />
              <Text className="text-16 text-2C2A2D">文案已复制成功</Text>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
};

export default React.memo(SelectCreateTypePanel);
