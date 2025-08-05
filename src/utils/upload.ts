/*
 * @Author: bruce
 * @Date: 2024-08-30 08:48:21
 * @FilePath: /seek-fish-taro/src/utils/upload.ts
 * @Description:
 */
import { envStore } from '@/store';
import { uuid } from '@/utils';
import request from '@/utils/request';
import { showError } from '@/utils/toast';
import Taro from '@tarojs/taro';

const IMAGE_HOST = 'https://static.wuyushepin.com/';

interface ISTSConfig {
  accessKeyId: string;
  accessKeySecret: string;
  bucket: string;
  endPoint: string;
  expiration: number;
  folder: string;
  policy: string;
  signature: string;
  stsToken: string;
}

function getFileExtension(filePath: string): string {
  const lastDotIndex = filePath.lastIndexOf('.');
  const lastSlashIndex = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));

  // 确保找到的点在最后一个斜杠之后
  if (lastDotIndex > lastSlashIndex) {
    return filePath.substring(lastDotIndex);
  }

  return '.jpg'; // 如果没有找到扩展名，默认返回 .jpg
}

const getSTSConfig = async (): Promise<ISTSConfig> => {
  const { err, res } = await request.post<ISTSConfig>(
    'io-service/app/oss/sts/config',
    {
      bucket: 'wuyu-public',
      folder: (envStore.getState().currentEnv === 'prod' ? 'pro' : 'test') + '/user/image', // test/user/image | pro/user/image
    },
    { needRegisterToken: true },
  );
  if (res) {
    return res;
  }
  throw err;
};

// 上传文件到OSS
export const uploadFile = async (
  filePath: string,
): Promise<{
  id: number;
  url: string;
  rawFileUrl: string;
}> => {
  // 首先获取STS凭证
  const { endPoint, accessKeyId, policy, signature, stsToken, bucket, folder } =
    await getSTSConfig();

  const fileType = getFileExtension(filePath);
  const fileName = uuid(30) + fileType;
  const key = `${folder}/${fileName}`;

  // 开始上传
  // try {
  const { data } = await Taro.uploadFile({
    url: endPoint,
    filePath,
    name: 'file',
    timeout: 60 * 1000, // 60秒超时
    formData: {
      key,
      policy,
      signature,
      OSSAccessKeyId: accessKeyId,
      'x-oss-security-token': stsToken,
    },
  });
  const { err, res } = await request.post<number>(
    'io-service/app/oss/saveFileInfo',
    {
      bucket,
      fileKey: key,
    },
    { needRegisterToken: true },
  );
  console.log('🚀 ~ upload file  save :', err, res);
  if (res) {
    return {
      id: res,
      url: IMAGE_HOST + key,
      rawFileUrl: filePath,
    };
  }
  throw new Error('图片上传失败');
};
