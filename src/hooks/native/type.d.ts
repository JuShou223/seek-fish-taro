export interface IPushyHook {
  updateInfo: IPushyCheckResult;
  packageVersion: string; // 当前的原生版本号
  getCurrentVersionInfo: () => Promise<IPushyCurrentVersionInfo>;
}

export interface IPushyCheckResult {
  // 已是最新版本，无需热更
  upToDate?: true;
  // 当前原生版本已过期，需要下载新的原生版本
  expired?: true;
  // 在pushy网页管理端设置的原生版本下载地址
  downloadUrl?: string;
  // 是否存在新的热更
  update?: true;
  // 新热更的版本名称
  name?: string;
  // 新热更的hash值
  hash?: string;
  // 新热更的更新说明
  description?: string;
  // 新热更携带的额外元数据
  metaInfo?: string;
  // 当前热更是否已暂停
  paused?:
    | 'app' // 当前应用所有原生版本暂停
    | 'package'; // 仅当前原生版本暂停
  // 其他信息
  message?: string;
}

export interface IPushyCurrentVersionInfo {
  name?: string;
  description?: string;
  metaInfo?: string;
}
