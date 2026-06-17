type BabelConfigApi = {
  readonly cache: (enabled: boolean) => void;
};

function babelConfig(api: BabelConfigApi): {
  readonly presets: readonly string[];
} {
  api.cache(true);

  return {
    presets: ["babel-preset-expo"],
  };
}

module.exports = babelConfig;
