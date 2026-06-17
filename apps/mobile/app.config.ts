type ConfigContext = import("expo/config").ConfigContext;
type ExpoConfig = import("expo/config").ExpoConfig;
type ExpoConfigWithRuntimeEngine = ExpoConfig & {
  readonly jsEngine: "hermes";
};

const mobileEnv = require("./src/config/mobile-env.ts") as typeof import("./src/config/mobile-env");

function appConfig(context: ConfigContext): ExpoConfig {
  const config = mobileEnv.readMobilePublicConfig();

  const expoConfig: ExpoConfigWithRuntimeEngine = {
    ...context.config,
    name: config.appName,
    slug: config.slug,
    scheme: config.scheme,
    version: config.build.version,
    orientation: "portrait",
    platforms: ["ios", "android"],
    jsEngine: "hermes",
    assetBundlePatterns: ["**/*"],
    ios: {
      ...context.config.ios,
      bundleIdentifier: config.iosBundleIdentifier,
      supportsTablet: true,
    },
    android: {
      ...context.config.android,
      package: config.androidPackage,
      permissions: [],
    },
    plugins: ["expo-router", "expo-secure-store", ["@clerk/expo", { appleSignIn: false }]],
    extra: {
      ...context.config.extra,
      appEnv: config.appEnv,
      convexUrl: config.convexUrl,
      localAuthUrl: config.localAuthUrl,
      telemetryCollectorUrl: config.telemetryCollectorUrl,
      eas: config.easProjectId === undefined ? undefined : { projectId: config.easProjectId },
    },
  };

  return expoConfig;
}

module.exports = appConfig;
