import { useUserStore } from '@/store/user';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import Taro from '@tarojs/taro';
import { create } from 'zustand';

interface IAccountInfo {
  id: number; // ID
  userId: number; // 会员ID
  payThirdUserId: number; // 交易三方用户表ID（银行卡用户）
  depoBalance: number; // 存管可用余额
  depoFreezeBalance: number; // 存管冻结金额
  version: number; // 版本号：乐观锁
  status: 'U' | 'D' | 'E' | 'F' | 'C'; // 开户状态（U: 未开户, D: 开户成功, E: 开户失败, F: 冻结, C: 注销）
  thirdAccountId?: string; // 三方账户ID（厦门银行: 客户ID，可选）
  virtualNo?: string; // 虚拟账号（可选）
  createTime: string; // 创建时间（格式：date-time）
  updateTime: string; // 更新时间（格式：date-time）
  successTime?: string; // 成功开户时间（格式：date-time，可选）
  type: '0' | '1'; //0 对公 1对私
}

interface IAccountState {
  accountInfo?: IAccountInfo;
  loadAccountInfo: () => Promise<IAccountInfo | undefined>;
  reset: () => void;
  status: 'U' | 'D' | 'E' | 'F' | 'C';
  depoBalance: number;
  checkAccountAndDoAction: (action: (valid: boolean) => void, updateStatus?: boolean) => void;
}

export const useAccountStore = create<IAccountState>()((set, get) => ({
  accountInfo: undefined,
  status: 'U',
  depoBalance: 0,
  loadAccountInfo: async () => {
    const userId = useUserStore.getState().userid;

    if (!userId) {
      return;
    }

    const { err, res } = await request.get<IAccountInfo>('member-service/acount/getUserAccount', {
      userId,
    });

    if (!err) {
      if (res) {
        set({ accountInfo: res, status: res.status, depoBalance: res.depoBalance });
      } else {
        set({ accountInfo: undefined, status: 'U', depoBalance: 0 });
      }
    }

    return res;
  },
  reset: () => {
    set({ accountInfo: undefined, status: 'U', depoBalance: 0 });
  },
  checkAccountAndDoAction: async (action: (valid: boolean) => void, updateStatus = false) => {
    if (updateStatus) {
      await get().loadAccountInfo();
    }
    if (get().status === 'D') {
      //
      action(true);
    } else if (get().status === 'U') {
      // 未开户 跳转到开户页面
      Taro.showModal({
        title: '申请物鱼卖家',
        content: '请先申请物鱼卖家后再进行该操作', // 内容
        confirmText: '申请',
        confirmColor: '#007AFF',
        cancelText: '取消',
        success(result) {
          if (result.confirm) {
            navigateTo({
              url: '/pages/user/applyseller/index?step=1',
            });
          }
        },
      });
      action(false);
    }
  },
}));
