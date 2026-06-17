export const supportedAppEnvironments = ["local", "test", "staging", "production"] as const;

export type SupportedAppEnvironment = (typeof supportedAppEnvironments)[number];
