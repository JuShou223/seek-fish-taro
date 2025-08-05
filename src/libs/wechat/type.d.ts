export interface ILaunchMiniProgramParams {
  path: string;
  onNavBack?: (res: any) => void;
}

export interface IShareMiniProgramParams {
  coverUrl: string;
  title: string;
  description: string;
  path: string;
}
