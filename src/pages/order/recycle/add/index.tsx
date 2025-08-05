/*
 * @Author: bruce
 * @Date: 2024-12-25 20:41:59
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/add/index.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text, ScrollView } from '@tarojs/components';
import classNames from 'classnames';
import { useEffect, useMemo, useRef, useState } from 'react';
import SelectItem from '@/pages/user/components/SelectItem';
import InputItem from '@/pages/user/components/InputItem';
import SFUploader from '@/components/SFUploader';
import SFTextarea from '@/components/SFTextarea';
import SFSelectPopup from '@/components/SFSelectPopup';
import SFDatePicker from '@/components/SFDatePicker';
import { isIOS, isRN } from '@/utils/platform';
import { useUserStore } from '@/store/user';
import Taro from '@tarojs/taro';
import { PRICE_POPUP_TYPE_ENUM } from '@/pages/order/types';
import { emit, useEventBus } from '@/libs/eventBus';
import request from '@/utils/request';
import router, { navigateTo } from '@/utils/router';
import { useRecycleOrderStore } from '@/store/recycleOrder';
import { useAddHook } from './useAddHook';
import GoodsListPopup from './components/GoodsListPopup';
import DetailGoodsItem from './components/DetailGoodsItem';
import { IRecycleAddGoodsItem, IRecycleItem, RECYLE_ORDER_STATS_ENUM } from '../types';
import ChangePricePopup from '../../componnets/ChangePricePopup';

const tips = '支持选择自有商品';

export default function OrderAdd() {
  const [channelShow, setChannelShow] = useState(false);
  const [payMethodShow, setPayMethodShow] = useState(false);
  const [logisticCompShow, setLogisticCompShow] = useState(false);
  const [datePopupShow, setDatePopupShow] = useState(false);
  const [goodsShow, setGoodsShow] = useState(false);
  const [isEdit, setEidt] = useState(false);

  const {
    orderId,
    orderInfo,
    payImageFiles,
    remarkImageFiles,
    channelList,
    payMethodList,
    logisticCompList,
    disabled,
    selectGoodsItem,
    showPricePoup,
    goodsAmount,
    setOrderInfo,
    onGetRecycleChannelList,
    onGetLogisticCompList,
    onGetDetailInfo,
    onCancelOrder,
    onSave,
    onSaveReceipt,
    handleConfirmGoods,
    setshowPricePoup,
    handleRefreshOrder,
    openPricePopup,
    setPayImageFiles,
    setRemarkImageFiles,
  } = useAddHook();

  const recycleOrderStore = useRecycleOrderStore(state => state);
  const { recycleGoodsInfo, setGoodsInfo } = recycleOrderStore;

  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook({
    bottomHeight:
      (orderInfo.orderState === RECYLE_ORDER_STATS_ENUM.RECEIVED && orderInfo.goodsSpuAddDto) ||
      orderInfo.orderState === RECYLE_ORDER_STATS_ENUM.WAIT_RECEIVE ||
      !orderId.current
        ? 84
        : 20,
  });
  const userStore = useUserStore();

  const title = useMemo(() => {
    return orderId.current ? orderInfo.orderStateDesc : '创建回收订单';
  }, [orderInfo]);

  const bottomHeight = isIOS() ? bottomSafeArea() : 0;
  const channelFloatLayoutHeight = useMemo(() => {
    const popupHeight = px2pix(54 * 4 + 54 + 8 + 20, 1) + bottomHeight;
    return popupHeight;
  }, [channelShow]);

  const payFloatLayoutHeight = useMemo(() => {
    const popupHeight = px2pix(324 + 54 + 8 + 20, 1) + bottomHeight;
    return popupHeight;
  }, [payMethodShow]);

  const alllowEdit = useMemo(() => {
    return isEdit || !orderId.current;
  }, [isEdit, orderId.current]);

  const handleFilesUploaded = val => {
    if (!alllowEdit) return;
    if (val.length > 0) {
      let idList: any[] = [];
      let urlList: any[] = [];
      val.forEach((item: any) => {
        const { id, url }: any = item;
        idList.push(id);
        urlList.push({ url });
      });
      orderInfo.payVoucherIdList = [...idList];
    } else {
      orderInfo.payVoucherIdList = [];
    }
    setOrderInfo({ ...orderInfo });
  };

  const handleRemarkFilesUploaded = val => {
    console.log('handleRemarkFilesUploaded val', val);
    if (!alllowEdit) return;
    if (val?.length > 0) {
      let idList: any[] = [];
      let urlList: any[] = [];
      val.forEach((item: any) => {
        const { id, url }: any = item;
        idList.push(id);
        urlList.push({ url });
      });
      orderInfo.remarkPictureIdList = [...idList];
    } else {
      orderInfo.remarkPictureIdList = [];
    }
    setOrderInfo({ ...orderInfo });
  };

  const handleChangeRemark = val => {
    if (!alllowEdit) return;
    orderInfo.remark = val;
    setOrderInfo({ ...orderInfo });
  };

  const handleConfirmChannel = val => {
    if (!alllowEdit) return;
    orderInfo.recycleChannel = val.message;
    setOrderInfo({ ...orderInfo });
  };

  const handleConfirmPayMethod = val => {
    if (!alllowEdit) return;
    orderInfo.payType = val.message;
    setOrderInfo({ ...orderInfo });
  };

  const handleConfirmLogisticComp = val => {
    if (!alllowEdit) return;
    orderInfo.shippingCompanyName = val.logisticsName;
    orderInfo.shippingCompanyCode = val.logisticsCode;
    setOrderInfo({ ...orderInfo });
  };

  const handleDateChange = ({ value }) => {
    if (!alllowEdit) return;
    orderInfo.payTime = value;
    setOrderInfo({ ...orderInfo });
  };

  const handleInputShippingNo = val => {
    if (!alllowEdit) return;
    orderInfo.shippingNo = val;
    setOrderInfo({ ...orderInfo });
  };

  const onEdit = () => {
    setEidt(true);
  };

  const handleRefreshPage = async (info: any) => {
    if (orderId.current) {
      onGetDetailInfo();
      emit('refresh-recycle-list', { id: info.id, isDelete: info.isDelete });
    }
  };

  const handleGoodsPage = (actionType: number = 1) => {
    if (!alllowEdit) return;
    if (actionType === 1) {
      // 新增
      navigateTo({
        url: '/pages/workspace/library/create/index?goodsType=3',
      });
    } else {
      // 编辑
      navigateTo({
        url: '/pages/workspace/library/edit/index?id=RecycleGoodsId&goodsType=3',
      });
    }
  };

  const handleRemove = () => {
    Taro.showModal({
      title: '移除商品',
      content: '是否确定移除该商品', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      success(result) {
        if (result.confirm) {
          recycleOrderStore.setState({ recycleGoodsInfo: null });
        }
      },
    });
  };

  const handleAddGoodsToWorkspace = () => {
    let skuList = recycleGoodsInfo.skuList.map(item => {
      item['skuImageId'] = item.skuImage;
      item['skuImageIdList'] = item.skuImageList;
      item['skuImageList'] = item.skuImageUrlList;
      item['skuImage'] = item.skuImageUrl;
      return {
        ...item,
      };
    });
    console.log('skuList::', skuList, recycleGoodsInfo);
    setGoodsInfo({
      ...recycleGoodsInfo,
      goodsType: 0,
      skuDtoList: skuList,
      skuList,
      spuImages: recycleGoodsInfo.spuImageIds,
    });
    setTimeout(() => {
      navigateTo({
        url: '/pages/workspace/library/create/index?goodsType=0&id=RecycleGoodsId',
      });
    }, 500);
  };

  useEffect(() => {
    onGetRecycleChannelList();
    onGetLogisticCompList();
    if (orderId.current) {
      onGetDetailInfo();
    }
  }, []);

  return (
    <SFLayout
      navigationOptions={{
        title,
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
      }}
      showNavigation
    >
      <ScrollView
        className="box-border w-full bg-EFEFEF"
        scrollY
        enableFlex
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
        style={{ height: scrollViewMaxHeight }}
      >
        <View className="box-border w-full h-full p-8 bg-EFEFEF">
          <View className="box-border w-full px-8 py-12 bg-white rounded-4">
            <View className="flex flex-row items-center h-48 w-ful">
              <Text className="font-semibold text-2C2A2D text-16">基础信息</Text>
            </View>
            <SelectItem
              label="回收渠道"
              value={orderInfo.recycleChannel}
              isRequired
              disabled={!alllowEdit}
              select={() => {
                setChannelShow(true);
              }}
            />
            <SelectItem
              label="快递公司"
              disabled={!alllowEdit}
              value={orderInfo.shippingCompanyName}
              select={() => {
                setLogisticCompShow(true);
              }}
            />
            <InputItem
              key="快递运单号"
              disabled={!alllowEdit}
              label="快递运单号"
              value={orderInfo.shippingNo}
              placeholder="请输入"
              onBlur={handleInputShippingNo}
            />
            <SelectItem
              label="付款时间"
              value={orderInfo.payTime}
              disabled={!alllowEdit}
              select={() => {
                setDatePopupShow(true);
              }}
            />
            <SelectItem
              label="支付方式"
              value={orderInfo.payType}
              disabled={!alllowEdit}
              select={() => {
                setPayMethodShow(true);
              }}
            />
          </View>
          <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
            <View className="flex flex-row items-center mb-12 w-ful">
              <Text className="font-semibold text-2C2A2D text-16">付款凭证</Text>
            </View>
            <SFUploader
              type="special"
              multiple
              maxCount={9}
              disabled={!alllowEdit}
              sizeLimit={30 * 1024 * 1024}
              onUploaded={handleFilesUploaded}
              initialFileList={payImageFiles}
            />
            <Text className="text-12 text-6A6A6A mt-11">
              图片仅支持JPG/JPEG/PNG格式，单张图片不能超过30M，最多添加 9 张图
            </Text>
          </View>
          <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
            <View className="flex flex-row items-center mb-12 w-ful">
              <Text className="font-semibold text-2C2A2D text-16">备注</Text>
            </View>
            <SFUploader
              type="special"
              multiple
              maxCount={9}
              sizeLimit={30 * 1024 * 1024}
              onUploaded={handleRemarkFilesUploaded}
              initialFileList={remarkImageFiles}
              disabled={!alllowEdit}
            />
            <Text className="text-12 text-6A6A6A mt-11">
              图片仅支持JPG/JPEG/PNG格式，单张图片不能超过30M，最多添加 9 张图
            </Text>
            <SFTextarea
              placeholder="建议填写卖家的收款账号/手机号/姓名/店铺信息/地址等"
              textClassName="h-58 w-full text-14 text-2C2A2D font-medium"
              className="box-border w-full px-6 py-3 mt-8 h-78 bg-F3F5F7 rounded-4"
              maxlength={200}
              value={orderInfo.remark}
              count
              disabled={!alllowEdit}
              onChange={handleChangeRemark}
            />
          </View>
          <View className="box-border w-full px-8 pb-12 mt-12 bg-white rounded-4">
            <View className="box-border flex flex-row items-center justify-between w-full h-48 bg-white border-b-1px border-F3F5F7">
              <Text className="font-medium text-2C2A2D text-16">商品信息</Text>
              {alllowEdit && !recycleGoodsInfo && (
                <View
                  className="box-border flex flex-row items-center justify-center h-32 px-6 border border-solid border-2C2A2D rounded-4"
                  onClick={() => {
                    handleGoodsPage(1);
                  }}
                >
                  <Text className="font-medium text-2C2A2D text-12">添加商品</Text>
                </View>
              )}
              {alllowEdit && recycleGoodsInfo && (
                <View className="flex flex-row items-center justify-end">
                  <View
                    className="box-border flex flex-row items-center justify-center h-32 px-6 mr-8 border border-solid border-2C2A2D rounded-4"
                    onClick={() => {
                      handleRemove();
                    }}
                  >
                    <Text className="font-medium text-2C2A2D text-12">移除</Text>
                  </View>
                  <View
                    className="box-border flex flex-row items-center justify-center h-32 px-6 border border-solid border-2C2A2D rounded-4"
                    onClick={() => {
                      handleGoodsPage(2);
                    }}
                  >
                    <Text className="font-medium text-2C2A2D text-12">编辑商品</Text>
                  </View>
                </View>
              )}
            </View>
            {!recycleGoodsInfo && (
              <View className="flex flex-row items-center justify-center w-full h-212">
                <View className="flex flex-col items-center justify-center">
                  <SvgImage name="svg_sale_empty" className="w-64 h-64" />
                  <View className="mt-19">
                    <Text className="font-medium text-black text-20">暂无商品</Text>
                  </View>
                </View>
              </View>
            )}
            {recycleGoodsInfo && (
              <View>
                {recycleGoodsInfo.skuList.map((item, index) => {
                  return (
                    <View key={item.skuId}>
                      <View className="w-full border-b-1px">
                        <DetailGoodsItem
                          goodsItem={item}
                          length={recycleGoodsInfo.skuList.length}
                          index={index}
                          isCreated
                          showButton={false}
                          showRemoveBtn={false}
                          openPricePopup={openPricePopup}
                          onRemove={data => handleRemove()}
                        />
                      </View>
                    </View>
                  );
                })}
                <View className="flex flex-row items-center justify-end w-full mt-8">
                  <Text className="">
                    共{recycleGoodsInfo.skuList?.length}件，合计¥{goodsAmount}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      <View className="box-border w-full px-12 pt-16 bg-FAFAFA h-84">
        {/* 新建 */}
        {!orderId.current && (
          <View className="flex flex-row items-center justify-center w-full">
            <View
              className={classNames(
                'flex flex-row items-center justify-center mr-16  border border-solid w-164 h-38  rounded-4',
                disabled ? 'bg-white border-BDBDBD' : 'bg-white border-2C2A2D',
              )}
              onClick={() => onSave(false)}
            >
              <Text
                className={classNames(
                  'font-medium text-16',
                  disabled ? 'text-BDBDBD' : 'text-2C2A2D',
                )}
              >
                保存
              </Text>
            </View>
            <View
              className={classNames(
                'flex flex-row items-center justify-center border border-solid  w-164 h-38 border-BDBDBD rounded-4',
                disabled ? 'bg-BDBDBD border-BDBDBD' : 'border-2C2A2D bg-2C2A2D',
              )}
              onClick={() => {
                onSaveReceipt(1, { id: orderId.current }, () => {
                  handleRefreshPage({ id: orderId.current });
                });
              }}
            >
              <Text
                className={classNames(
                  'font-medium text-16',
                  disabled ? 'text-white' : 'text-white',
                )}
              >
                保存并签收
              </Text>
            </View>
          </View>
        )}
        {/* 待收货 */}
        {orderId.current &&
          orderInfo.orderState === RECYLE_ORDER_STATS_ENUM.WAIT_RECEIVE &&
          !isEdit && (
            <View className="flex flex-row items-center justify-end w-full">
              <View
                className={classNames(
                  'flex flex-row items-center justify-center mr-16  border border-solid w-88 h-38  rounded-4 bg-white border-2C2A2D',
                )}
                onClick={() => onEdit()}
              >
                <Text className={classNames('font-medium text-16 text-2C2A2D')}>编辑订单</Text>
              </View>
              <View
                className={classNames(
                  'flex flex-row items-center justify-center mr-16  border border-solid w-88 h-38  rounded-4 bg-white border-2C2A2D',
                )}
                onClick={() =>
                  onCancelOrder({ id: orderId.current }, () => {
                    handleRefreshPage({ id: orderId.current, isDelete: true });
                  })
                }
              >
                <Text className={classNames('font-medium text-16 text-2C2A2D')}>取消订单</Text>
              </View>
              <View
                className={classNames(
                  'flex flex-row items-center justify-center border border-solid  w-88 h-38 border-BDBDBD rounded-4 border-2C2A2D bg-2C2A2D',
                )}
                onClick={() => {
                  onSaveReceipt(2, { id: orderId.current }, () => {
                    handleRefreshPage({ id: orderId.current, isDelete: true });
                  });
                }}
              >
                <Text className={classNames('font-medium text-16 text-white')}>确认收货</Text>
              </View>
            </View>
          )}
        {/* 待收货编辑 */}
        {orderId.current &&
          orderInfo.orderState === RECYLE_ORDER_STATS_ENUM.WAIT_RECEIVE &&
          isEdit && (
            <View className="flex flex-row items-center justify-center w-full">
              <View
                className={classNames(
                  'flex flex-row items-center justify-center border border-solid w-334 h-38 border-2C2A2D bg-2C2A2D rounded-4',
                )}
                onClick={() => onSave(false)}
              >
                <Text className={classNames('font-medium text-16 text-white ')}>保存</Text>
              </View>
            </View>
          )}
        {/* 已签收编辑且有商品信息 */}
        {orderId.current &&
          orderInfo.orderState === RECYLE_ORDER_STATS_ENUM.RECEIVED &&
          orderInfo.goodsSpuAddDto && (
            <View className="flex flex-row items-center justify-center w-full">
              <View
                className={classNames(
                  'flex flex-row items-center justify-center border border-solid w-334 h-38 border-2C2A2D bg-2C2A2D rounded-4',
                )}
                onClick={() => {
                  handleAddGoodsToWorkspace();
                }}
              >
                <Text className={classNames('font-medium text-16 text-white ')}>添加到商品库</Text>
              </View>
            </View>
          )}
      </View>
      <SFSelectPopup
        show={channelShow}
        popupTitle=""
        list={channelList}
        transProps={{ code: 'code', label: 'message' }}
        floatLayoutHeight={channelFloatLayoutHeight}
        scrollViewHeight={px2pix(216, 1)}
        onCancel={() => setChannelShow(false)}
        onConfirm={handleConfirmChannel}
      />
      <SFSelectPopup
        show={payMethodShow}
        popupTitle=""
        list={payMethodList}
        transProps={{ code: 'code', label: 'message' }}
        floatLayoutHeight={payFloatLayoutHeight}
        scrollViewHeight={px2pix(324, 1)}
        onCancel={() => setPayMethodShow(false)}
        onConfirm={handleConfirmPayMethod}
      />
      <SFSelectPopup
        show={logisticCompShow}
        popupTitle=""
        list={logisticCompList}
        transProps={{ code: 'logisticsCode', label: 'logisticsName' }}
        floatLayoutHeight={payFloatLayoutHeight}
        scrollViewHeight={px2pix(324, 1)}
        onCancel={() => setLogisticCompShow(false)}
        onConfirm={handleConfirmLogisticComp}
      />
      <SFDatePicker
        show={datePopupShow}
        onConfirm={handleDateChange}
        onCancel={() => setDatePopupShow(false)}
        separator="-"
        value={[]}
      />
      <GoodsListPopup
        tips={tips}
        show={goodsShow}
        onConfirm={handleConfirmGoods}
        onCancel={() => {
          setGoodsShow(false);
        }}
      />
      {selectGoodsItem.current && (
        <ChangePricePopup
          priceType={PRICE_POPUP_TYPE_ENUM.Recycle}
          goodsItem={selectGoodsItem.current as IRecycleAddGoodsItem}
          show={showPricePoup}
          noServer
          onClose={() => setshowPricePoup(false)}
          refreshOrder={handleRefreshOrder}
        />
      )}
    </SFLayout>
  );
}
