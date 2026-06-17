export type WebBuildInfo = {
  readonly builtAt: string;
  readonly commit: string;
  readonly version: string;
};

export const webBuildInfo: WebBuildInfo = {
  builtAt: "local",
  commit: "local",
  version: "0.0.0",
};
