type ConfigContext = import("expo/config").ConfigContext;
type ExpoConfig = import("expo/config").ExpoConfig;
type ConfigPlugin = import("expo/config-plugins").ConfigPlugin;
type ExpoConfigWithRuntimeEngine = ExpoConfig & {
  readonly jsEngine: "hermes";
  readonly splash?: {
    readonly backgroundColor: string;
    readonly image: string;
    readonly resizeMode: "contain" | "cover" | "native";
  };
};

const mobileEnv = require("./src/config/mobile-env.ts") as typeof import("./src/config/mobile-env");
const configPlugins = require("expo/config-plugins") as typeof import("expo/config-plugins");

const productionBlockedAndroidPermissions = [
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
  "android.permission.ACCESS_WIFI_STATE",
  "android.permission.READ_EXTERNAL_STORAGE",
  "android.permission.SYSTEM_ALERT_WINDOW",
  "android.permission.USE_BIOMETRIC",
  "android.permission.USE_FINGERPRINT",
  "android.permission.VIBRATE",
  "android.permission.WRITE_EXTERNAL_STORAGE",
  "android.permission.REORDER_TASKS",
] as const;
const startupSurfaceColor = "#02070d";
const splashImage = "./assets/splash.png";
const splashImageWidth = 320;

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
    icon: "./assets/icon.png",
    splash: {
      backgroundColor: startupSurfaceColor,
      image: splashImage,
      resizeMode: "contain",
    },
    ios: {
      ...context.config.ios,
      bundleIdentifier: config.iosBundleIdentifier,
      supportsTablet: true,
    },
    android: {
      ...context.config.android,
      package: config.androidPackage,
      adaptiveIcon: {
        backgroundColor: startupSurfaceColor,
        foregroundImage: "./assets/adaptive-icon-foreground.png",
      },
      permissions: [],
      ...(config.appEnv === "local" || config.appEnv === "test"
        ? {}
        : { blockedPermissions: [...productionBlockedAndroidPermissions] }),
    },
    web: {
      ...context.config.web,
      favicon: "./assets/favicon.png",
    },
    plugins: [
      "expo-router",
      "expo-secure-store",
      "@maplibre/maplibre-react-native",
      [
        "expo-splash-screen",
        {
          backgroundColor: startupSurfaceColor,
          image: splashImage,
          imageWidth: splashImageWidth,
          resizeMode: "contain",
          dark: {
            backgroundColor: startupSurfaceColor,
            image: splashImage,
          },
        },
      ],
      ["@clerk/expo", { appleSignIn: false }],
    ],
    extra: {
      ...context.config.extra,
      appEnv: config.appEnv,
      convexUrl: config.convexUrl,
      localAuthUrl: config.localAuthUrl,
      mobileConfig: config,
      telemetryCollectorUrl: config.telemetryCollectorUrl,
      eas: config.easProjectId === undefined ? undefined : { projectId: config.easProjectId },
    },
  };

  return withIosModularHeaders(expoConfig);
}

module.exports = appConfig;

const withIosModularHeaders: ConfigPlugin = (config) => {
  return configPlugins.withDangerousMod(config, [
    "ios",
    async (modConfig) => {
      const fs = await import("node:fs/promises");
      const path = await import("node:path");
      const podfilePath = path.join(modConfig.modRequest.platformProjectRoot, "Podfile");
      const podfile = await fs.readFile(podfilePath, "utf8");
      const modularHeadersDirective = "use_modular_headers!";

      if (podfile.includes(modularHeadersDirective)) {
        return modConfig;
      }

      await fs.writeFile(
        podfilePath,
        podfile.replace(
          "prepare_react_native_project!",
          `${modularHeadersDirective}\n\nprepare_react_native_project!`,
        ),
      );

      return modConfig;
    },
  ]);
};
