import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "eslint.config.mjs",
      ".local/**",
      ".turbo/**",
      "**/.turbo/**",
      "coverage/**",
      "**/coverage/**",
      "dist/**",
      "**/dist/**",
      "build/**",
      "**/build/**",
      "apps/web/lighthouserc.cjs",
      "convex/_generated/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "apps/mobile/ios/**",
      "apps/mobile/android/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: [
            "vitest.config.ts",
            "lint-staged.config.ts",
            "apps/web/vite.config.ts",
            "apps/web/playwright.config.ts",
            "apps/web/e2e/*.ts",
          ],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/strict-boolean-expressions": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
    },
  },
  {
    files: ["tools/cli/src/**/*.ts"],
    rules: {
      "no-console": "off",
    },
  },
  {
    files: [
      "apps/mobile/app.config.ts",
      "apps/mobile/babel.config.ts",
      "apps/mobile/metro.config.ts",
    ],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
);
