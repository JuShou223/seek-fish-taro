/*
 * @Author: bruce
 * @Date: 2024-09-12 11:04:43
 * @FilePath: /seek-fish-taro/src/pages/user/settings/article/const.ts
 * @Description:
 */

export const aboutUsData = {
  title: '关于我们',
  detail: '关于我们详情',
};

export const buyerNoticeData = {
  title: '买家须知',
  detail: '买家须知详情',
};

export const privacyPolicyData = {
  title: '隐私条款',
  detail: '隐私条款详情',
};

export const userAgreementData = {
  title: '用户协议',
  detail: '用户协议详情',
};

export const defList = [
  {
    label: '关于我们',
    id: '1',
    url: '/pages/user/settings/article/aboutwy/index',
    data: aboutUsData,
  },
  {
    label: '用户协议',
    id: '2',
    url: '/pages/user/settings/article/useragreement/index',
    data: userAgreementData,
  },
  {
    label: '隐私政策',
    id: '3',
    url: '/pages/user/settings/article/privacypolicy/index',
    data: privacyPolicyData,
  },
  {
    label: '买家须知',
    id: '4',
    url: '/pages/user/settings/article/buyernotice/index',
    data: buyerNoticeData,
  },
];
