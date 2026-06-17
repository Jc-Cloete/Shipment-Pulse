const config = {
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  preset: "jest-expo",
  testMatch: ["<rootDir>/src/**/*.test.tsx"],
  watchman: false,
} as const;

export default config;
