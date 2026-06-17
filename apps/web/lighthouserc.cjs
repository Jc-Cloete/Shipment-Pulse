module.exports = {
  ci: {
    assert: {
      assertions: {
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 1 }],
        "categories:performance": ["error", { minScore: 1 }],
        "categories:seo": ["error", { minScore: 1 }],
      },
    },
    collect: {
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--headless=new --no-sandbox",
        formFactor: "desktop",
        screenEmulation: {
          disabled: true,
        },
        throttlingMethod: "provided",
      },
      startServerCommand: "pnpm preview",
      startServerReadyPattern: "Local:",
      startServerReadyTimeout: 30_000,
      url: ["http://127.0.0.1:4173/"],
    },
    upload: {
      outputDir: "../../.local/lighthouse",
      target: "filesystem",
    },
  },
};
