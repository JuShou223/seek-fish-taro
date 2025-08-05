/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/im/tipoff/index.tsx
 * @Description: 举报
 */

import SFTextarea from '@/components/SFTextarea';
import SFUploader, { IUploaderFile } from '@/components/SFUploader';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import Title from '@/pages/goods/create/components/Title';
import BottomButton from '@/pages/user/components/BottomButton';
import request from '@/utils/request';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classNames from 'classnames';
import { useMemo, useState } from 'react';

export default function IMTipOff() {
  const [reason, setReason] = useState<string>('');
  const [fileList, setFileList] = useState<any[]>([]);

  const { params }: any = Taro.useRouter();

  const { containerHeight } = useScrollViewHook();
  const scrollViewHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    return containerHeight - bottomHeight - px2pix(54 + 12 + 20, 1);
  }, [containerHeight]);

  const disabled = useMemo(() => {
    return !reason || fileList.length === 0;
  }, [reason, fileList.length]);

  const handleUpload = (file: IUploaderFile[]) => {
    if (!file[0]?.id) return;
    setFileList(fileList.concat(file));
  };

  const onReport = async () => {
    const { reporterUserId, reporterShopName, reportedUserId, reportedShopName } = params;
    const { res, err } = await request.post('member-service/reportRecords/add', {
      reporterUserId: reporterUserId, // 举报人用户ID
      reporterShopName: reporterShopName,
      reportedUserId: reportedUserId, // 被举报人用户ID
      reportedShopName: reportedShopName,
      reportReason: reason,
      imageUrls: fileList.map(item => item.id)?.toString(),
    });
    if (!err) {
      Taro.showToast({
        title: '举报成功',
        icon: 'none',
      });
    }
  };

  const rederBottomBtn = () => {
    const onConfirmSend = async () => {
      Taro.showModal({
        title: '确定举报',
        content: '确定上报到平台', // 内容
        confirmText: '确定',
        confirmColor: '#007AFF',
        cancelText: '取消',
        success(result) {
          if (result.confirm) {
            onReport();
          }
        },
      });
    };

    return (
      <View
        className={classNames(
          'box-border flex flex-row items-center justify-end w-full px-8 bg-white',
          'h-84',
        )}
      >
        <BottomButton disabled={disabled} btnText="提交" onConfirm={onConfirmSend} />
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '举报', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-full h-full px-8 pt-12 bg-F5F5F5">
        <View className="w-full" style={{ height: scrollViewHeight }}>
          <View className="box-border w-full px-8 py-12 pb-32 bg-white rounded-8">
            <Title>填写理由</Title>
            <View className="mt-11">
              <Text className="text-12 text-6A6A6A">请输入详细的举报理由帮助平台进行判断。</Text>
            </View>
            <SFTextarea
              placeholder="请输入"
              textClassName="h-58 w-full text-14 text-2C2A2D font-medium"
              className="box-border w-full h-64 px-6 py-3 mt-8 bg-F3F5F7 rounded-4"
              maxlength={200}
              value={reason}
              count
              onChange={setReason}
            />
            <View className="w-full mt-32">
              <SFUploader
                type="special"
                multiple
                maxCount={9}
                sizeLimit={10 * 1024 * 1024}
                onUploaded={handleUpload}
              />
            </View>
          </View>
        </View>
        {rederBottomBtn()}
      </View>
    </SFLayout>
  );
}
