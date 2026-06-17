type MetroConfigModule = typeof import("expo/metro-config");
type MetroConfig = import("expo/metro-config").MetroConfig;
type MetroResolver = NonNullable<NonNullable<MetroConfig["resolver"]>["resolveRequest"]>;
type MetroResolverContext = Parameters<MetroResolver>[0];
type MetroResolution = ReturnType<MetroResolver>;

const metroConfigModule = require("expo/metro-config") as MetroConfigModule;
const config: MetroConfig = metroConfigModule.getDefaultConfig(__dirname);
const expoResolveRequest: MetroResolver | null | undefined = config.resolver.resolveRequest;

const resolveRequestWithJsExtensionRetry: MetroResolver = (
  context: MetroResolverContext,
  moduleName: string,
  platform: string | null,
): MetroResolution => {
  const resolveRequest = expoResolveRequest ?? context.resolveRequest;

  if (!shouldRetryWithoutJsExtension(moduleName)) {
    return resolveRequest(context, moduleName, platform);
  }

  try {
    return resolveRequest(context, moduleName, platform);
  } catch {
    const moduleNameWithoutJsExtension = moduleName.slice(0, -".js".length);
    return resolveRequest(context, moduleNameWithoutJsExtension, platform);
  }
};

const configWithJsExtensionRetry: MetroConfig = {
  ...config,
  resolver: {
    ...config.resolver,
    resolveRequest: resolveRequestWithJsExtensionRetry,
  },
};

module.exports = configWithJsExtensionRetry;

function shouldRetryWithoutJsExtension(moduleName: string): boolean {
  return (
    moduleName.endsWith(".js") && (moduleName.startsWith("./") || moduleName.startsWith("../"))
  );
}
