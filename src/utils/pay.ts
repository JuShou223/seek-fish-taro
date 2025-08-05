import { addAppActiveListener, openSchemaUrl } from '@/libs/tool';
import { launchMiniProgram } from '@/libs/wechat';
import { PAGE_TYPE_ENUM, PAY_TYPE_ENUM } from '@/pages/order/types';
import { envStore, useUserStore } from '@/store';
import { HOST_MAP } from '@/store/env';
import { PayMethod, useOrderStore } from '@/store/order';
import { isAndroid, isWeapp } from '@/utils/platform';
import request from '@/utils/request';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { showError, showSuccess } from '@/utils/toast';
import Taro from '@tarojs/taro';

interface IAliPayRes {
  amount: number; // 金额
  channelId: string | null; // 渠道 ID
  currency: string | null; // 货币类型
  data: {
    gateway_url: string; // 网关 URL
  };
  platOrderId: string; // 平台订单 ID
  tenantOrderId: string; // 租户订单 ID
  transactionChannel: string | null; // 交易渠道
  transactionMethod: string | null; // 交易方法
}

interface IWxPayRes {
  amount: number;
  channelId: string | null;
  currency: string | null;
  data: {
    appId: string;
    nonceStr: string;
    package: string;
    paySign: string;
    signType: keyof Taro.requestOrderPayment.SignType;
    timeStamp: string;
  };
  platOrderId: string;
  tenantOrderId: string;
  transactionChannel: string | null;
  transactionMethod: string | null;
}

interface ITransferPayRes {
  amount: number; // 金额
  channelId: string | null; // 渠道 ID
  currency: string | null; // 货币
  data: {
    subBankName: string; // 子银行名称
    subAccName: string; // 子账户名称
    inAcctFlag: string; // 账户标识
    transAmt: string; // 交易金额
    subBaseAcctNo: string; // 子基础账户号码
    platOrderId: string; // 平台订单 ID
    tenantOrderId: string; // 租户订单 ID
  };
  transactionChannel: string | null; // 交易渠道
  transactionMethod: string | null; // 交易方法
}

export const getOrderTypePage = (tenantId: PAY_TYPE_ENUM) => {
  if (tenantId === PAY_TYPE_ENUM.PURCHASE_ORDER) {
    return PAGE_TYPE_ENUM.PURCHASE_ORDER;
  } else if (tenantId === PAY_TYPE_ENUM.ENTRUST_ORDER) {
    return PAGE_TYPE_ENUM.ENTRUST_ORDER;
  }
  return PAGE_TYPE_ENUM.PURCHASE_ORDER;
};

export const payByWallet = async (
  orderSn: string,
  orderId: number | string,
  replacePage,
  tenantId: PAY_TYPE_ENUM,
) => {
  const { err, res } = await request.post<{ platOrderId: string; amount: number }>(
    'trade-service/v1/balance/pay',
    {
      orderSn,
      tenantId,
    },
  );

  if (!err) {
    Taro.hideLoading();
    // 支付成功
    showSuccess('支付成功');
    const { amount } = res!;
    useOrderStore.getState().resetData();
    navigateWithParams(
      '/pages/pay/result/index',
      {
        type: '余额支付',
        result: 1,
        orderId,
        amount,
        tenantOrderId: orderSn,
        orderPageType: getOrderTypePage(tenantId),
      },
      { type: replacePage ? 'redirectTo' : 'navigateTo' },
    );
  }
};

export const payByHuiFuWxPay = async (
  orderSn: string,
  orderId: number | string,
  amount: number,
  replacePage: boolean,
  tenantId: PAY_TYPE_ENUM,
) => {
  // 小程序环境直接走微信支付
  if (isWeapp) {
    const { code } = await Taro.login();
    const { err, res } = await request.post<IWxPayRes>('trade-service/pay/aggregatePay', {
      tenantOrderId: orderSn,
      payType: PayMethod.HuiFuWxPay,
      jsCode: code,
      tenantId,
    });
    if (res) {
      const { data, amount: _amount, tenantOrderId } = res;
      if (!data) {
        Taro.hideLoading();
        // 支付失败, 参数错误
        navigateWithParams(
          '/pages/pay/result/index',
          {
            type: '微信支付',
            result: 2,
            orderId,
            amount,
            tenantOrderId,
            orderPageType: getOrderTypePage(tenantId),
          },
          { type: replacePage ? 'redirectTo' : 'navigateTo' },
        );
        return;
      }
      const { appId, nonceStr, package: _package, paySign, signType, timeStamp } = data;
      const result = await Taro.requestPayment({
        timeStamp,
        nonceStr,
        package: _package,
        paySign,
        signType,
        complete: () => {
          Taro.hideLoading();
        },
        success: (_res: any) => {
          console.log('🚀 ~ payByHuiFuWxPay ~ res:', _res);
          const { payCompletedPage } = _res || {};
          if (payCompletedPage) {
            // 点金计划 会跳到广告页
            payCompletedPage.onLoad?.(() => {
              console.log('🚀 ~ 小程序广告页弹出:');
            });
            payCompletedPage.onUnload?.(() => {
              console.log('🚀 ~ 小程序广告页关闭:');
              navigateWithParams(
                '/pages/pay/result/index',
                {
                  type: '微信支付',
                  result: 1,
                  orderId,
                  amount,
                  tenantOrderId,
                  orderPageType: getOrderTypePage(tenantId),
                },
                { type: replacePage ? 'redirectTo' : 'navigateTo' },
              );
            });
          } else {
            navigateWithParams(
              '/pages/pay/result/index',
              {
                type: '微信支付',
                result: 1,
                orderId,
                amount,
                tenantOrderId,
                orderPageType: getOrderTypePage(tenantId),
              },
              { type: replacePage ? 'redirectTo' : 'navigateTo' },
            );
          }
        },
        fail: _err => {
          console.log('🚀 ~ payByHuiFuWxPay ~ err:', err);
          // 支付失败
          navigateWithParams(
            '/pages/pay/result/index',
            {
              type: '微信支付',
              result: 2,
              orderId,
              amount,
              tenantOrderId,
              orderPageType: getOrderTypePage(tenantId),
            },
            { type: replacePage ? 'redirectTo' : 'navigateTo' },
          );
        },
      });
      console.log('🚀 ~ payByHuiFuWxPay ~ result:', result);
    }
  } else {
    // RN 唤起微信小程序进行支付
    const token = useUserStore.getState().accessToken;
    const env = envStore.getState().currentEnv;
    launchMiniProgram({
      path: `/pages/pay/wxpay/index?orderSn=${orderSn}&token=${token}&env=${env}`,
      onNavBack: res => {
        console.log('🚀 ~ payByHuiFuWxPay ~ res:', res);
        Taro.hideLoading();
        if (res) {
          const { data } = res;
          const { extMsg } = data || {};
          if (extMsg === 'cancel') {
            // 取消支付 啥都不干
            navigateWithParams(
              '/pages/pay/result/index',
              {
                type: '微信支付',
                result: 2,
                orderId,
                amount,
                tenantOrderId: orderSn,
                orderPageType: getOrderTypePage(tenantId),
              },
              { type: replacePage ? 'redirectTo' : 'navigateTo' },
            );
          } else if (extMsg === 'success') {
            // 支付成功
            navigateWithParams(
              '/pages/pay/result/index',
              {
                type: '微信支付',
                result: 1,
                orderId,
                amount,
                tenantOrderId: orderSn,
                orderPageType: getOrderTypePage(tenantId),
              },
              { type: replacePage ? 'redirectTo' : 'navigateTo' },
            );
          } else {
            // 支付失败
            navigateWithParams(
              '/pages/pay/result/index',
              {
                type: '微信支付',
                result: 0,
                orderId,
                amount,
                tenantOrderId: orderSn,
                orderPageType: getOrderTypePage(tenantId),
              },
              { type: replacePage ? 'redirectTo' : 'navigateTo' },
            );
          }
        }
      },
    });
  }
};

export const payByHuiFuAliPay = async (
  orderSn: string,
  orderId: number | string,
  replacePage: boolean,
  tenantId: PAY_TYPE_ENUM,
) => {
  const { err, res } = await request.post<IAliPayRes>('trade-service/pay/aggregatePay', {
    tenantOrderId: orderSn,
    payType: PayMethod.HuiFuAliPay,
    tenantId,
  });
  if (res) {
    Taro.hideLoading();
    console.log('🚀 ~ pay: ~ res:', res);
    const { data, amount, tenantOrderId } = res;
    if (!data) {
      // 支付失败, 参数错误
      navigateWithParams(
        '/pages/pay/result/index',
        {
          type: '支付宝支付',
          result: 0,
          amount,
          tenantOrderId,
          orderId,
          orderPageType: getOrderTypePage(tenantId),
        },
        { type: replacePage ? 'redirectTo' : 'navigateTo' },
      );
    }
    const { gateway_url } = data;
    if (gateway_url) {
      // if (isAndroid()) {
      const encodedUrl = encodeURIComponent(gateway_url + '?_s=web-other');
      const schemaUrl = `alipays://platformapi/startapp?saId=10000007&qrcode=${encodedUrl}`;
      openSchemaUrl(schemaUrl);
      // 跳转到支付结果页面

      addAppActiveListener(() => {
        console.log('🚀 ~ active:');
        navigateWithParams(
          '/pages/pay/result/index',
          {
            type: '支付宝支付',
            result: 2, // 等待态
            orderId,
            amount,
            tenantOrderId,
            orderPageType: getOrderTypePage(tenantId),
          },
          { type: 'redirectTo' },
        );
      });
    } else {
      showError('支付宝支付参数异常');
    }
  }
};

export const payByLargeTransfer = async (
  orderSn: string,
  orderId: number | string,
  applyId: number,
  replacePage: boolean,
  tenantId: PAY_TYPE_ENUM,
) => {
  // 大额转账
  const { err, res } = await request.post<ITransferPayRes>('trade-service/v1/largeTransfer/pay', {
    orderSn,
    applyId,
    tenantId,
  });
  if (!err && res) {
    const { data } = res;
    const { subBankName, subAccName, inAcctFlag, subBaseAcctNo, transAmt } = data;
    Taro.hideLoading();
    navigateWithParams(
      '/pages/pay/transferResult/index',
      {
        result: 1,
        orderId,
        subBankName: encodeURIComponent(subBankName),
        subAccName: encodeURIComponent(subAccName),
        inAcctFlag,
        subBaseAcctNo,
        transAmt,
        orderSn,
        orderPageType: getOrderTypePage(tenantId),
      },
      { type: replacePage ? 'redirectTo' : 'navigateTo' },
    );
  }
};

export const pay = async (options: {
  orderSn: string;
  orderId: number | string;
  payMethod: PayMethod;
  amount: number;
  tenantId?: PAY_TYPE_ENUM; // 支付类型，1销售订单2受托订单
  applyId?: number; // 银行卡绑卡id
  replacePage?: boolean; // 跳转结果页是否替换当前页面
}) => {
  const {
    orderSn,
    orderId,
    payMethod,
    amount,
    tenantId = PAY_TYPE_ENUM.PURCHASE_ORDER,
    applyId,
    replacePage = true,
  } = options;
  if (payMethod === PayMethod.wallet) {
    // 钱包支付
    return payByWallet(orderSn, orderId, replacePage, tenantId);
  }
  if (payMethod === PayMethod.HuiFuWxPay) {
    // 微信支付
    return payByHuiFuWxPay(orderSn, orderId, amount, replacePage, tenantId);
  }

  if (payMethod === PayMethod.HuiFuAliPay) {
    // 支付宝支付
    return payByHuiFuAliPay(orderSn, orderId, replacePage, tenantId);
  }

  if (payMethod === PayMethod.LargeTransfer) {
    // 大额转账
    return payByLargeTransfer(orderSn, orderId, applyId!, replacePage, tenantId);
  }
};

// App唤起小程序支付调用
export const payOnlyWxPay = async (
  orderSn: string,
  token: string,
  env: string,
  tenantId: PAY_TYPE_ENUM,
) => {
  const { code } = await Taro.login();
  const { err, res } = await request.post<IWxPayRes>(
    'trade-service/pay/aggregatePay',
    {
      tenantOrderId: orderSn,
      payType: PayMethod.HuiFuWxPay,
      jsCode: code,
      tenantId,
    },
    {
      header: { token },
      apiHost: HOST_MAP[env].api,
    },
  );
  console.log('🚀 ~ payOnlyWxPay ~ res:', res);
  if (!err && res) {
    return new Promise((resolve, reject) => {
      const { data, amount, tenantOrderId } = res;
      if (!data) {
        return reject(new Error('参数错误'));
      }
      const { appId, nonceStr, package: _package, paySign, signType, timeStamp } = data;
      if (!nonceStr || !_package || !paySign || !signType || !timeStamp) {
        return reject(new Error('参数错误'));
      }
      Taro.requestPayment({
        timeStamp,
        nonceStr,
        package: _package,
        paySign,
        signType,
        success: _res => {
          console.log('🚀 ~ payByHuiFuWxPay ~ res:', _res);
          resolve(_res);
        },
        fail: _err => {
          console.log('🚀 ~ payByHuiFuWxPay ~ err:', err);
          reject(_err);
        },
      });
    });
  } else {
    return Promise.reject(err);
  }
};
