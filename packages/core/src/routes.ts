export const screenKeys = {
  authSignIn: "auth.signIn",
  authSignUp: "auth.signUp",
  appHome: "app.home",
  appProjectsIndex: "app.projects.index",
  appProjectsDetail: "app.projects.detail",
  appProfile: "app.profile",
} as const;

export type ScreenKey = (typeof screenKeys)[keyof typeof screenKeys];
