const config = {
  "*.{ts,tsx,md,json,yml,yaml,css}": ["prettier --write"],
  "*.{ts,tsx}": ["eslint --max-warnings=0"],
};

export default config;
