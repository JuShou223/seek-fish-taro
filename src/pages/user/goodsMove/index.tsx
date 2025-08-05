import SFLayout from '@/layouts';
import { Text, View, Image } from '@tarojs/components';
import React, { useCallback, useEffect, useState } from 'react';
import request from '@/utils/request';
import LoginWeGo from '@/pages/user/goodsMove/loginWeGo';
import DraftList from '@/pages/user/goodsMove/draftList';
import SFButton from '@/components/SFButton';
import { useEventBus } from '@/libs/eventBus';
import { showInfo } from '@/utils/toast';
import Taro from '@tarojs/taro';
import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';

// 同步记录类型
interface SyncRecord {
  id?: number;
  createdAt?: string;
  syncStatus: 0 | 1 | 2;
}

// 获取同步状态文本的函数
const getSyncStatusText = (status: 0 | 1 | 2): string => {
  switch (status) {
    case 0:
      return '同步中';
    case 1:
      return '成功';
    case 2:
      return '失败';
    default:
      return '';
  }
};

// 获取最后一条同步记录的函数
const getLastSyncRecord = async (): Promise<SyncRecord | null> => {
  try {
    const res = await request.get('goods-service/syncRecords/queryLastRecord');
    if (!res?.err) {
      return res.res as SyncRecord;
    }
    showInfo('获取同步记录失败');
    return null;
  } catch (error) {
    showInfo('获取同步记录失败');
    return null;
  }
};

// 商品列表项类型
interface GoodsItem {
  id: number;
  goodsName: string;
  images: { fileUrl: string }[];
  missingField?: string;
}

export default function GoodsMove(): JSX.Element {
  const [inited, setInited] = useState<boolean>(false);
  const [syncPage, setSyncPage] = useState<boolean>(false);
  const [syncLastTask, setSyncLastTask] = useState<SyncRecord>({} as SyncRecord);
  const [goodsList, setGoodsList] = useState<GoodsItem[]>([]);
  const { containerHeight } = useScrollViewHook();

  const LastTimeAlert: React.FC = React.memo(() => {
    return (
      <View className="bg-F3F5F7 py-4 px-6">
        <Text className="text-14 text-6A6A6A">
          上次同步时间：{syncLastTask?.createdAt}，同步状态：
          {getSyncStatusText(syncLastTask.syncStatus)}
        </Text>
      </View>
    );
  });

  const getTableData = async (): Promise<void> => {
    try {
      Taro.showLoading();
      const res = await request.post('goods-service/wgGoodsSpu/listAll', {});
      if (!res?.err) {
        if (res?.res) {
          setGoodsList(res.res as GoodsItem[]);
        }
      } else {
        showInfo('获取商品列表失败');
      }
    } catch (error) {
      showInfo('获取商品列表失败');
    } finally {
      Taro.hideLoading();
    }
  };

  const checkSyncStatus = async (): Promise<void> => {
    const res = await getLastSyncRecord();
    if (res && res.syncStatus !== 0) {
      init();
    } else {
      setTimeout(() => {
        checkSyncStatus();
      }, 3000);
    }
  };

  const init = async (): Promise<void> => {
    setInited(false);
    setSyncPage(false);
    const res = await getLastSyncRecord();
    if (res) {
      setSyncLastTask(res);
      if (res.syncStatus !== 0) {
        await getTableData();
      } else {
        checkSyncStatus();
      }
    }
    setInited(true);
  };

  const toSyncPage = (): void => {
    if (syncLastTask.syncStatus === 0) {
      showInfo('正在同步中，请稍后再试');
      init();
      return;
    }
    setSyncPage(true);
  };

  useEventBus('refresh-goodsMove-page', () => {
    init();
  });

  useEffect(() => {
    init();
  }, []);

  const renderHeaderRight = (): JSX.Element => {
    return (
      <SFButton type="black" size="small" plain width="none" className="w-60" onClick={toSyncPage}>
        再次同步
      </SFButton>
    );
  };

  return (
    <SFLayout
      navigationOptions={{
        title: '商品搬家',
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: !syncPage && syncLastTask?.syncStatus !== 0 && renderHeaderRight(),
      }}
      showNavigation
    >
      <View className="flex flex-col" style={{ height: containerHeight }}>
        {inited && syncLastTask?.id && !syncPage && <LastTimeAlert />}
        {inited &&
          (!syncLastTask?.id || syncPage) &&
          (!syncLastTask?.id || syncLastTask?.syncStatus !== 0) && <LoginWeGo reload={init} />}
        {inited && syncLastTask?.id && !syncPage && syncLastTask?.syncStatus !== 0 && (
          <DraftList goodsList={goodsList} />
        )}
        {syncLastTask?.syncStatus === 0 && (
          <View className="flex flex-col h-full items-center justify-center">
            <View>
              <SvgImage name="svg_loading" className="h-100 w-100" />
            </View>
            <View className="mt-40 pb-100">
              <Text>
                <Text>同步中，请耐心等待……</Text>
              </Text>
            </View>
          </View>
        )}
      </View>
    </SFLayout>
  );
}
