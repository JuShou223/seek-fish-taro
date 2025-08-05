/*
 * @Author: bruce
 * @Date: 2024-08-28 13:30:40
 * @FilePath: /seek-fish-taro/src/components/SFBrankListPopup/index.tsx
 * @Description: 银行卡,即将废弃
 */
import { View, ScrollView, Image } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import request from '@/utils/request';
import type { IBankListItem } from '@/pages/user/types/index';
import SFSearch from '@/components/SFSearch';
import OrderSearchHeader from '@/pages/order/componnets/OrderSearchHeader';
import classNames from 'classnames';

interface IBrankListPopup {
  show: boolean;
  onCancel: any;
  onConfirm: any;
  popupTitle: string;
  bankType?: string; // 银行类型
  selectBankCode?: string;
}

const MainBankKey = 'bank'; // 主行标志
const scrollViewHeight = 300;

const SFBrankListPopup: React.FC<IBrankListPopup> = ({
  show = false,
  onCancel,
  onConfirm,
  popupTitle = '请选择',
  bankType = MainBankKey,
  selectBankCode,
}) => {
  const [bankList, setBankList] = useState<IBankListItem[]>([]);
  const pageNo = useRef(1);
  const [total, setTotal] = useState(0);
  const hasMore = useMemo(() => bankList.length < total, [bankList, total]);

  const onGetBankList = async () => {
    const { res, err } = await request.get('member-service/openSupportBank/supportBankList');
    if (!err) {
      console.log('onGetBankList res123:', res);
      setBankList(res);
    }
  };

  const onGetBranchBankList = async branchName => {
    const { res: branchRes, err: branchErr } = await request.get(
      'member-service/openSupportBank/supportBranchBankList',
      { bankCode: selectBankCode, limit: 50, pageNo: pageNo.current, branchName },
    );
    if (!branchErr) {
      const { total: _total, records = [] } = branchRes;
      setTotal(_total);
      setBankList(records);
      if (pageNo.current === 1) {
        setBankList([...records]);
      } else {
        setBankList([...bankList, ...records]);
      }
    }
  };

  const handleSelect = async (bankItem: IBankListItem) => {
    setBankList([]);
    onConfirm(bankItem);
  };

  const onScrollToLower = () => {
    console.log('onScrollToLower');
    if (hasMore && !isMainBank) {
      pageNo.current += 1;
      onGetBranchBankList('');
    }
  };

  const handleCancel = () => {
    setBankList([]);
    onCancel();
  };

  const isMainBank = useMemo(() => {
    return bankType === MainBankKey;
  }, [bankType]);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const titleHeight = isMainBank ? 64 : 48;
    const popupHeight = px2pix(48 + titleHeight, 1) + scrollViewHeight + bottomHeight;
    return popupHeight;
  }, []);

  const handleSearch = (branchName: string) => {
    pageNo.current = 1;
    onGetBranchBankList(branchName);
  };

  useEffect(() => {
    if (show) {
      if (bankType === MainBankKey) {
        onGetBankList();
      } else {
        onGetBranchBankList('');
      }
    } else {
      setBankList([]);
    }
  }, [bankType, show]);

  return (
    <FloatLayout
      isOpened={show}
      onClose={handleCancel}
      height={floatLayoutHeight}
      showCloseIcon={false}
    >
      <View className="box-border w-full bg-white rounded-t-8">
        {!isMainBank && (
          <View className="box-border flex items-center justify-center h-64 border-b-1px px-26">
            <OrderSearchHeader placeholder="请输入" onSearch={handleSearch} showBackIcon={false} />
          </View>
        )}
        {isMainBank && (
          <View className="flex flex-row items-center justify-center h-48 text-6A6A6A text-14 border-b-1px">
            {popupTitle}
          </View>
        )}
        <ScrollView
          className="w-full"
          scrollY
          enhanced
          showScrollbar={false}
          style={{ height: scrollViewHeight }}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
          onScrollToLower={onScrollToLower}
        >
          {bankList.length > 0 &&
            bankList.map((item, index) => {
              return (
                <View
                  key={item.bankCode}
                  className="flex flex-row items-center justify-center w-full h-40 text-2C2A2D text-16 border-b-1px"
                  onClick={() => handleSelect(item)}
                >
                  {item.logoUrl && (
                    <View className="w-20 h-20 mr-8">
                      <Image src={item.logoUrl} className="w-full h-full" />
                    </View>
                  )}
                  {bankType === MainBankKey ? item.bankName : item.branchName}
                </View>
              );
            })}
        </ScrollView>

        <View
          className="flex flex-row items-center justify-center h-48 text-6A6A6A text-20"
          onClick={onCancel}
        >
          取消
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SFBrankListPopup);
